import logging
from collections import Counter

from src.ingestion.loader import load_directory
from src.chunking.chunker import chunk_documents
from src.utils.helpers import nettoyer_texte, est_table_des_matieres

logging.basicConfig(level=logging.WARNING, format="%(levelname)s | %(message)s")

# 1) Chargement
docs = load_directory()
print(f"{len(docs)} pages/documents chargés")

# 2) Écarter les tables des matières (AVANT le nettoyage)
avant = len(docs)
docs = [d for d in docs if not est_table_des_matieres(d["text"])]
print(f"{avant - len(docs)} pages de table des matières écartées")

# 3) Nettoyage du texte
for d in docs:
    d["text"] = nettoyer_texte(d["text"])

# 4) Chunking, puis retrait des chunks trop courts
chunks = chunk_documents(docs, chunk_size=800, chunk_overlap=150)
avant = len(chunks)
chunks = [c for c in chunks if len(c["text"]) >= 50]
print(f"{avant - len(chunks)} chunks trop courts supprimés")

# 5) Statistiques
longueurs = [len(c["text"]) for c in chunks]
print(f"\n{len(docs)} pages → {len(chunks)} chunks")
print(f"Taille min / moyenne / max : {min(longueurs)} / {sum(longueurs)//len(longueurs)} / {max(longueurs)}")

print("\nChunks par catégorie :")
for cat, n in Counter(c["metadata"]["categorie"] for c in chunks).items():
    print(f"  {cat:<30} {n}")

print("\nFichiers les plus volumineux :")
for source, n in Counter(c["metadata"]["source"] for c in chunks).most_common(5):
    print(f"  {n:>5}  {source}")

print("\nExemple de deux chunks consécutifs :")
for c in chunks[10:12]:
    print(c["id"])
    print(c["text"], "\n" + "-" * 60)