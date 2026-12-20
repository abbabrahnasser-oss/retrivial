SEPARATEURS = ["\n\n", "\n", ". ", " "]


def _decouper(texte: str, taille: int, overlap: int, separateurs: list[str]) -> list[str]:
    """Découpe récursivement : on essaie le séparateur le plus 'naturel' d'abord."""
    if len(texte) <= taille:
        return [texte]

    # Dernier recours : coupe brute au caractère
    if not separateurs:
        pas = taille - overlap
        return [texte[i:i + taille] for i in range(0, len(texte), pas)]

    sep, *reste = separateurs

    # 1) Morceaux trop grands : on les redécoupe avec le séparateur suivant
    atomes = []
    for morceau in texte.split(sep):
        if not morceau.strip():
            continue
        if len(morceau) > taille:
            atomes.extend(_decouper(morceau, taille, overlap, reste))
        else:
            atomes.append(morceau)

    # 2) On regroupe les petits morceaux jusqu'à atteindre la taille max
    chunks = []
    courant: list[str] = []
    for atome in atomes:
        if courant and len(sep.join(courant)) + len(sep) + len(atome) > taille:
            chunks.append(sep.join(courant))
            # Overlap : on garde la fin du chunk précédent comme début du suivant
            while courant and (
                len(sep.join(courant)) > overlap
                or len(sep.join(courant)) + len(sep) + len(atome) > taille
            ):
                courant.pop(0)
        courant.append(atome)

    if courant:
        chunks.append(sep.join(courant))
    return chunks


def chunk_documents(documents: list[dict], chunk_size: int = 800, chunk_overlap: int = 150) -> list[dict]:
    """Transforme la liste de pages/documents en liste de chunks avec métadonnées."""
    if chunk_overlap >= chunk_size:
        raise ValueError("chunk_overlap doit être inférieur à chunk_size")

    chunks = []
    for doc in documents:
        morceaux = _decouper(doc["text"], chunk_size, chunk_overlap, SEPARATEURS)
        for i, texte in enumerate(morceaux):
            metadata = dict(doc["metadata"])      # copie, pour ne pas modifier l'original
            metadata["chunk_index"] = i
            chunks.append({
                "id": f"{metadata['source']}|p{metadata['page']}|c{i}",
                "text": texte.strip(),
                "metadata": metadata,
            })
    return chunks