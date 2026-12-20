
from src.embeddings.embedder import Embedder

emb = Embedder()
docs = [
    "Le salarié a droit à 18 jours de congés payés par an.",
    "Les achats supérieurs à 200 000 MAD nécessitent un appel d'offres.",
    "Les mots de passe doivent être changés tous les 90 jours.",
]
vecs = emb.embed_documents(docs)
q = emb.embed_query("Combien de jours de vacances ai-je ?")

for texte, v in zip(docs, vecs):
    print(f"{float(q @ v):.3f}  {texte}")