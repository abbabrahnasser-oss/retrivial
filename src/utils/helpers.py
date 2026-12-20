import re


def nettoyer_texte(texte: str) -> str:
    """Supprime le bruit typique des PDF : points de suite, espaces multiples."""
    texte = re.sub(r"[.…·_\-]{4,}", " ", texte)   # ........ ou ------
    texte = re.sub(r"[ \t]+", " ", texte)          # espaces multiples
    texte = re.sub(r" *\n *", "\n", texte)         # espaces autour des retours à la ligne
    texte = re.sub(r"\n{3,}", "\n\n", texte)       # lignes vides multiples
    return texte.strip()


def est_table_des_matieres(texte: str, seuil: float = 0.3) -> bool:
    """Une page est une table des matières si beaucoup de lignes finissent par '.... 18'."""
    lignes = [l for l in texte.split("\n") if l.strip()]
    if len(lignes) < 5:
        return False
    avec_points = sum(bool(re.search(r"\.{4,}\s*\d+\s*$", l)) for l in lignes)
    return avec_points / len(lignes) > seuil