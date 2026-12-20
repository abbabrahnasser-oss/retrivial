

from sentence_transformers import SentenceTransformer


class Embedder:
    def __init__(self, model_name: str = "intfloat/multilingual-e5-base"):
        self.model = SentenceTransformer(model_name)

    def embed_documents(self, textes: list[str]):
        """Vectorise des passages (chunks). Le préfixe 'passage: ' est requis par e5."""
        textes = [f"passage: {t}" for t in textes]
        return self.model.encode(
            textes,
            normalize_embeddings=True,
            batch_size=32,
            show_progress_bar=True,
        )

    def embed_query(self, question: str):
        """Vectorise une question. Le préfixe 'query: ' est requis par e5."""
        return self.model.encode(f"query: {question}", normalize_embeddings=True)