import logging
from pathlib import Path

from docx import Document
from pypdf import PdfReader

logger = logging.getLogger(__name__)

RACINE = Path(__file__).resolve().parents[2]
DOSSIER_SOURCE = RACINE / "data" / "raw"


def _creer_document(texte: str, source: str, categorie: str, type_fichier: str, page: int | None) -> dict:
    """Format unique utilisé dans tout le pipeline : texte + métadonnées."""
    return {
        "text": texte,
        "metadata": {
            "source": source,
            "categorie": categorie,
            "type": type_fichier,
            "page": page,
        },
    }


def load_pdf(path: Path, categorie: str) -> list[dict]:
    """Un PDF devient une liste de documents : un par page non vide."""
    reader = PdfReader(path)
    documents = []

    for numero, page in enumerate(reader.pages, start=1):
        texte = (page.extract_text() or "").strip()
        if not texte:
            logger.warning("Page vide ignorée : %s (page %d)", path.name, numero)
            continue
        documents.append(_creer_document(texte, path.name, categorie, "pdf", numero))

    return documents


def load_docx(path: Path, categorie: str) -> list[dict]:
    """Un DOCX n'a pas de notion de page : un seul document pour tout le fichier."""
    doc = Document(path)

    paragraphes = [p.text.strip() for p in doc.paragraphs if p.text.strip()]

    # Les tableaux ne sont pas dans doc.paragraphs : on les lit à part
    lignes_tableaux = []
    for tableau in doc.tables:
        for ligne in tableau.rows:
            cellules = [c.text.strip() for c in ligne.cells]
            if any(cellules):
                lignes_tableaux.append(" | ".join(cellules))

    texte = "\n".join(paragraphes + lignes_tableaux)
    if not texte:
        logger.warning("Document vide ignoré : %s", path.name)
        return []

    return [_creer_document(texte, path.name, categorie, "docx", None)]


LOADERS = {
    ".pdf": load_pdf,
    ".docx": load_docx,
}


def load_directory(dossier: str | Path = DOSSIER_SOURCE) -> list[dict]:
    """Parcourt data/raw/<categorie>/ et charge tous les fichiers supportés."""
    dossier = Path(dossier)
    documents = []

    for categorie in sorted(dossier.iterdir()):
        if not categorie.is_dir():
            continue

        for fichier in sorted(categorie.rglob("*")):
            if not fichier.is_file() or fichier.name.startswith("~$"):
                continue

            loader = LOADERS.get(fichier.suffix.lower())
            if loader is None:
                logger.warning("Format non supporté, ignoré : %s", fichier.name)
                continue

            try:
                documents.extend(loader(fichier, categorie.name))
            except Exception as e:  # un fichier corrompu ne doit pas tout bloquer
                logger.error("Erreur sur %s : %s", fichier.name, e)

    return documents