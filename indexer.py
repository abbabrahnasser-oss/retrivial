import logging

from src.ingestion.loader import load_directory
from src.chunking.chunker import chunk_documents
from src.utils.helpers import nettoyer_texte, est_table_des_matieres
from src.embeddings.embedder import Embedder
from src.vectordb.vector_store import VectorStore

logging.basicConfig(level=logging.ERROR, format="%(levelname)s | %(message)s")


def indexer_tout() -> dict:
    """Pipeline complet : data/raw -> chunks -> base vectorielle.

    Meme logique que l'original (chargement, filtre des tables des matieres,
    nettoyage, chunking, embedding, upsert). Utilisable par la CLI
    (`python indexer.py`) et par l'API (`POST /api/index`).
    """
    docs = load_directory()
    docs = [d for d in docs if not est_table_des_matieres(d["text"])]
    for d in docs:
        d["text"] = nettoyer_texte(d["text"])

    chunks = [c for c in chunk_documents(docs, 800, 150) if len(c["text"]) >= 50]
    print(f"{len(chunks)} chunks à indexer")

    emb = Embedder()
    vecteurs = emb.embed_documents([c["text"] for c in chunks])

    store = VectorStore()
    store.ajouter(chunks, vecteurs)
    stockes = store.compter()
    print(f"Base vectorielle : {stockes} chunks stockés")

    return {"documents": len(docs), "chunks": len(chunks), "stockes": stockes}


if __name__ == "__main__":
    indexer_tout()
