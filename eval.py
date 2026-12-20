from pathlib import Path
import yaml

from src.embeddings.embedder import Embedder
from src.vectordb.vector_store import VectorStore

questions = yaml.safe_load(Path("tests/questions.yaml").read_text(encoding="utf-8"))
emb, store = Embedder(), VectorStore()

K_MAX = 10
rangs = []

print(f"{'rang':>5}  question")
for q in questions:
    if q["source"] is None:
        continue                                     # hors corpus : testé avec le LLM
    resultats = store.rechercher(emb.embed_query(q["question"]), k=K_MAX)
    sources = [r["metadata"]["source"] for r in resultats]
    rang = sources.index(q["source"]) + 1 if q["source"] in sources else None
    rangs.append(rang)
    print(f"{str(rang or '-'):>5}  {q['question'][:70]}")

n = len(rangs)
for k in (1, 3, 5, 10):
    hits = sum(1 for r in rangs if r is not None and r <= k)
    print(f"Bon fichier dans le top-{k:<2} : {hits}/{n} ({100 * hits // n} %)")