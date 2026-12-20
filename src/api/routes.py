"""Routes FastAPI; elles délèguent sans duplication au moteur dans ask.py."""

from typing import Any

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field


router = APIRouter(tags=["rag"])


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
