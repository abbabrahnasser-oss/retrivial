import re
from src.embeddings.embedder import Embedder
from src.vectordb.vector_store import VectorStore
from src.llm.llm_client import LLMClient
from src.prompts.prompt_templates import SYSTEM_PROMPT, construire_prompt_utilisateur


DEBUG = True

emb, store, llm = Embedder(), VectorStore(), LLMClient()


REFORMULATION_PROMPT = """Réécris la question de l'utilisateur pour une recherche documentaire :
- corrige les fautes et l'orthographe,
- remplace l'argot et les abréviations par des termes formels ("taf" → "travail"),
- garde le même sens, en une seule phrase,
- réponds uniquement avec la question réécrite, sans explication."""


def reformuler(question: str) -> str:
    return llm.generate(REFORMULATION_PROMPT, question).strip()


def repondre(question: str, k: int = 6, categorie: str | None = None) -> tuple[str, list[dict]]:
    question_propre = reformuler(question)
    if DEBUG:
        print(f"\n[reformulée] {question_propre}")
    resultats = store.rechercher(emb.embed_query(question_propre), k=k, categorie=categorie)
    # On donne au LLM la question reformulée : le contexte est cohérent avec elle
    reponse = llm.generate(SYSTEM_PROMPT, construire_prompt_utilisateur(question_propre, resultats))
    return reponse, resultats


def sources_citees(reponse: str, resultats: list[dict]) -> list[tuple[int, dict]]:
    """Ne garde que les passages réellement cités ([1], [2]...) dans la réponse."""
    numeros = {int(n) for n in re.findall(r"\[(\d+)\]", reponse)}
    return [(i, r) for i, r in enumerate(resultats, start=1) if i in numeros]


if __name__ == "__main__":
    while True:
        q = input("\nQuestion (vide pour quitter) : ").strip()
        if not q:
            break
        reponse, resultats = repondre(q)

        if DEBUG:
            print("\n--- DEBUG : passages récupérés ---")
            for i, r in enumerate(resultats, start=1):
                m = r["metadata"]
                print(f"[{i}] {r['distance']:.3f} {m['source']} p.{m['page']}")
                print("    " + r["text"][:200].replace("\n", " "))
            print("--- fin debug ---")

        print("\n" + reponse)
        citees = sources_citees(reponse, resultats)
        if citees:
            print("\nSources :")
            for i, r in citees:
                print(f"  [{i}] {r['metadata']['source']} p.{r['metadata']['page']}")