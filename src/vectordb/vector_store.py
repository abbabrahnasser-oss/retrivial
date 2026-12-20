from pathlib import Path
import chromadb

RACINE = Path(__file__).resolve().parents[2]
DOSSIER_DB = RACINE / "data" / "vectorstore"


class VectorStore:
    def __init__(self, nom_collection: str = "documents"):
        self.client = chromadb.PersistentClient(path=str(DOSSIER_DB))
        self.collection = self.client.get_or_create_collection(
            name=nom_collection,
            metadata={"hnsw:space": "cosine"},   # distance cosinus
        )

    def ajouter(self, chunks: list[dict], embeddings, taille_lot: int = 500):
        """Ajoute les chunks par lots (limite interne de ChromaDB)."""
        for i in range(0, len(chunks), taille_lot):
            lot = chunks[i:i + taille_lot]
            self.collection.upsert(
                ids=[c["id"] for c in lot],
                documents=[c["text"] for c in lot],
                embeddings=[e.tolist() for e in embeddings[i:i + taille_lot]],
                metadatas=[self._nettoyer_meta(c["metadata"]) for c in lot],
            )

    @staticmethod
    def _nettoyer_meta(meta: dict) -> dict:
        # ChromaDB n'accepte pas None comme valeur (ex. page des DOCX)
        return {k: (v if v is not None else -1) for k, v in meta.items()}

    def rechercher(self, vecteur_question, k: int = 5, categorie: str | None = None):
        filtre = {"categorie": categorie} if categorie else None
        res = self.collection.query(
            query_embeddings=[vecteur_question.tolist()],
            n_results=k,
            where=filtre,
        )
        return [
            {"text": t, "metadata": m, "distance": d}
            for t, m, d in zip(res["documents"][0], res["metadatas"][0], res["distances"][0])
        ]

    def compter(self) -> int:
        return self.collection.count()