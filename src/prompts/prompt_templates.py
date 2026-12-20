SYSTEM_PROMPT = """Tu es un assistant qui répond aux questions à partir de documents internes.

Règles strictes :
1. Réponds UNIQUEMENT avec les informations du CONTEXTE fourni.
2. Si le contexte contient la réponse, donne-la.
   S'il ne contient que des informations partielles ou des principes généraux
   liés à la question, donne ce qui est disponible et précise ce qui manque.
   Ne dis "Je ne trouve pas cette information dans les documents." que si le contexte
   ne contient rien de lié à la question.
3. N'invente rien et n'utilise pas tes connaissances générales.
4. Réponds en français, de façon claire et concise.
5. Cite tes sources entre crochets, par exemple [1] ou [2], selon les numéros du contexte.
6. Si un document est un modèle contenant des champs à remplir (ex. [NOM DE L'ENTREPRISE]), signale-le.
7. N'affirme que ce que le contexte dit explicitement. Un questionnaire ou une liste de
   questions n'est pas une obligation : ne le présente pas comme tel.
8. N'ajoute pas de ligne "Sources" ni de résumé final : les sources sont affichées séparément.

"""


def construire_contexte(resultats: list[dict]) -> str:
    blocs = []
    for i, r in enumerate(resultats, start=1):
        m = r["metadata"]
        blocs.append(f"[{i}] (source : {m['source']}, page {m['page']})\n{r['text']}")
    return "\n\n".join(blocs)


def construire_prompt_utilisateur(question: str, resultats: list[dict]) -> str:
    return f"CONTEXTE :\n{construire_contexte(resultats)}\n\nQUESTION : {question}"