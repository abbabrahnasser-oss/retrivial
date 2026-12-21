"""Routes FastAPI; elles délèguent sans duplication au moteur dans ask.py."""

import logging
import re
import threading
from datetime import datetime
from pathlib import Path
from typing import Any

from fastapi import APIRouter, File, HTTPException, UploadFile
from pydantic import BaseModel, Field

logger = logging.getLogger(__name__)

router = APIRouter(tags=["rag"])

RACINE = Path(__file__).resolve().parents[2]
DOSSIER_RAW = RACINE / "data" / "raw"
FORMATS_ACCEPTES = {".pdf", ".docx"}
TAILLE_MAX_OCTETS = 50 * 1024 * 1024  # 50 Mo par fichier téléversé

# --- État d'indexation partagé entre les requêtes ---------------------------
_index_lock = threading.Lock()
_index_state: dict[str, Any] = {
    "state": "idle",  # idle | running | done | error
    "started_at": None,
    "finished_at": None,
    "chunks": None,
    "error": None,
}


def _horodatage() -> str:
    return datetime.now().isoformat(timespec="seconds")


def _etat_index() -> dict[str, Any]:
    with _index_lock:
        return dict(_index_state)


def _lancer_indexation() -> dict[str, Any]:
    """Lance l'indexation dans un thread d'arrière-plan (idempotent)."""
    with _index_lock:
        if _index_state["state"] == "running":
            return dict(_index_state)
        _index_state.update(
            state="running",
            started_at=_horodatage(),
            finished_at=None,
            chunks=None,
            error=None,
        )

    def _job() -> None:
        try:
            # Import différé : indexer.py charge le modèle d'embeddings.
            from indexer import indexer_tout

            resultat = indexer_tout()
            with _index_lock:
                _index_state.update(
                    state="done",
                    finished_at=_horodatage(),
                    chunks=resultat.get("chunks"),
                    error=None,
                )
        except Exception as exc:  # noqa: BLE001 — le détail part vers l'UI
            logger.exception("Échec de l'indexation")
            with _index_lock:
                _index_state.update(
                    state="error",
                    finished_at=_horodatage(),
                    error=str(exc)[:300] or exc.__class__.__name__,
                )

    threading.Thread(target=_job, name="indexation", daemon=True).start()
    return _etat_index()


class AskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=4_000)
    k: int = Field(default=6, ge=1, le=12)
    categorie: str | None = Field(default=None, max_length=200)


class Source(BaseModel):
    citation: int
    source: str
    page: int | None
    categorie: str | None
    type: str | None
    excerpt: str
    distance: float | None


class AskResponse(BaseModel):
    answer: str
    sources: list[Source]


@router.get("/health")
def health() -> dict[str, str]:
    """Sonde légère : ne charge ni modèle d'embeddings ni LLM."""
    return {"status": "ok"}


@router.post("/ask", response_model=AskResponse)
def ask_question(payload: AskRequest) -> AskResponse:
    """Exécute le pipeline RAG existant et ne retourne que ses citations."""
    try:
        # Import volontairement différé : /health reste disponible même si le
        # modèle local ou les clés LLM ne sont pas encore configurés.
        from ask import repondre, sources_citees

        answer, results = repondre(
            payload.question.strip(), k=payload.k, categorie=payload.categorie
        )
        cited = sources_citees(answer, results)
    except Exception as exc:
        # Le détail reste dans les logs serveur et ne divulgue ni clés ni chemins.
        raise HTTPException(
            status_code=503,
            detail="Le moteur RAG est temporairement indisponible. Vérifiez le serveur.",
        ) from exc

    sources: list[Source] = []
    for citation, result in cited:
        metadata: dict[str, Any] = result["metadata"]
        page = metadata.get("page")
        sources.append(
            Source(
                citation=citation,
                source=str(metadata.get("source", "Document sans titre")),
                page=None if page in (None, -1) else int(page),
                categorie=metadata.get("categorie"),
                type=metadata.get("type"),
                excerpt=str(result["text"])[:500],
                distance=float(result["distance"])
                if result.get("distance") is not None
                else None,
            )
        )

    return AskResponse(answer=answer, sources=sources)


@router.get("/stats")
def stats() -> dict[str, Any]:
    """Statistiques légères du corpus : aucun modèle d'embeddings chargé."""
    fichiers = [
        f
        for f in DOSSIER_RAW.rglob("*")
        if f.is_file()
        and f.suffix.lower() in FORMATS_ACCEPTES
        and not f.name.startswith("~$")
    ]
    categories = sorted(
        {f.relative_to(DOSSIER_RAW).parts[0] for f in fichiers if f.relative_to(DOSSIER_RAW).parts}
    )

    chunks: int | None = None
    try:
        # ChromaDB seul (pas de modèle) ; indisponible -> l'UI garde son défaut.
        from src.vectordb.vector_store import VectorStore

        chunks = VectorStore().compter()
    except Exception:  # noqa: BLE001 — /stats doit rester disponible
        logger.info("Comptage des chunks indisponible")

    return {
        "documents": len(fichiers),
        "categories": categories,
        "chunks": chunks,
        "index": _etat_index(),
    }


@router.get("/index")
def etat_indexation() -> dict[str, Any]:
    """État de la dernière/demande d'indexation (sans rien déclencher)."""
    return _etat_index()


@router.post("/index")
def demarrer_indexation() -> dict[str, Any]:
    """Déclenche une ré-indexation complète de data/raw en arrière-plan."""
    return _lancer_indexation()


@router.post("/upload")
async def televerser_fichier(file: UploadFile = File(...)) -> dict[str, Any]:
    """Dépose un .pdf/.docx dans data/raw/ puis lance l'indexation."""
    nom = Path(file.filename or "").name
    suffix = Path(nom).suffix.lower()
    if suffix not in FORMATS_ACCEPTES:
        raise HTTPException(
            status_code=415,
            detail="Format non supporté : seuls les fichiers .pdf et .docx sont acceptés.",
        )

    contenu = await file.read()
    if not contenu:
        raise HTTPException(status_code=400, detail="Le fichier téléversé est vide.")
    if len(contenu) > TAILLE_MAX_OCTETS:
        raise HTTPException(status_code=413, detail="Fichier trop volumineux (50 Mo maximum).")

    # Nom de fichier sûr, sans chemin, avec suffixe conservé.
    nom_propre = re.sub(r"[^\w.\- ]+", "_", nom, flags=re.UNICODE).strip(" .")
    nom_propre = nom_propre or f"document{suffix}"

    dossier = DOSSIER_RAW / "televersments"
    dossier.mkdir(parents=True, exist_ok=True)
    destination = dossier / nom_propre
    if destination.exists():
        destination = dossier / f"{datetime.now():%Y%m%d-%H%M%S}-{nom_propre}"

    try:
        destination.write_bytes(contenu)
    except OSError as exc:
        raise HTTPException(
            status_code=500, detail="Impossible d'enregistrer le fichier sur le serveur."
        ) from exc

    index = _lancer_indexation()
    return {
        "ok": True,
        "filename": destination.name,
        "categorie": "televersments",
        "index": index,
    }
