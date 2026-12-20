from src.embeddings.embedder import Embedder
from src.vectordb.vector_store import VectorStore

emb, store = Embedder(), VectorStore()



questions = [
    "Quelle procédure suivre pour un achat de 3000 MAD ?",
    "Que faire en cas de harcèlement au travail ?",
    "Quelle est la politique d'utilisation des réseaux sociaux ?",
    "Quelle est la capitale de l'Australie ?",
]

for question in questions:
    print("=" * 70)
    print("QUESTION :", question)
    for r in store.rechercher(emb.embed_query(question), k=10):
        m = r["metadata"]
        print(f"\n[{r['distance']:.3f}] {m['source']} | {m['categorie']} | p.{m['page']}")
        print(r["text"][:250].replace("\n", " "))