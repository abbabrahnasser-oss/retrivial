# NEXORA — RetrivalAG

Plateforme RAG (retrieval-augmented generation) : indexation de documents
(`data/raw`), recherche vectorielle (ChromaDB), génération de réponses citées
(LLM) — avec une API FastAPI et une interface web React/Vite en français.

## Structure

| Chemin | Rôle |
| --- | --- |
| `ask.py` | Moteur RAG : `repondre(question, k, categorie)` → `(réponse, résultats)` |
| `indexer.py` | Pipeline d'indexation : `data/raw` → chunks → base vectorielle (CLI + API) |
| `main.py` | Pipeline hors ligne (ingestion → chunks → embeddings → vecteurs) |
| `eval.py` | Évaluation CLI du ranking |
| `src/api/` | API FastAPI (`/api/health`, `/ask`, `/stats`, `/index`, `/upload`) |
| `src/` | ingestion, chunking, embeddings, LLM, prompts, vectordb |
| `frontend/` | Interface React + Vite + TypeScript (6 écrans des maquettes `Maquette/`) |
| `data/raw/` | Documents sources par catégorie |
| `data/vectorstore/` | Base ChromaDB persistante |

## Lancement local

### 1. Backend (API RAG, port 8000)

```bash
# dépendances Python (Python ≥ 3.10)
python3 -m venv .venv
source .venv/bin/activate        # Windows : .venv\Scripts\activate
pip install -r requirements.txt

# clés LLM (voir src/llm) — ex. dans un fichier .env
# OPENAI_API_KEY=...

# première indexation du corpus (optionnel mais recommandé)
python indexer.py

# serveur API
uvicorn src.api.app:app --host 0.0.0.0 --port 8000
# → http://localhost:8000/api/health
```

### 2. Frontend (port 5173)

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173
```

Le serveur Vite relaie `/api` vers `http://localhost:8000`
(configurable via `VITE_PROXY_TARGET`, voir `frontend/vite.config.ts`).
Pour appeler l'API directement depuis le navigateur, copiez
`frontend/.env.example` vers `frontend/.env` et renseignez
`VITE_API_BASE_URL=http://localhost:8000` (CORS ouvert sur les ports 5173-5175).

Build de production : `npm run build` (résultat dans `frontend/dist`).

## Endpoints API

| Méthode | Route | Rôle |
| --- | --- | --- |
| `GET` | `/api/health` | Sonde légère (aucun modèle chargé) |
| `POST` | `/api/ask` | `{question, k?, categorie?}` → `{answer, sources[]}` (citations + extraits) |
| `GET` | `/api/stats` | Documents, catégories, chunks, état d'indexation |
| `GET` | `/api/index` | État de la/dernière indexation |
| `POST` | `/api/index` | Déclenche une ré-indexation complète (arrière-plan) |
| `POST` | `/api/upload` | Téléverse un `.pdf`/`.docx` dans `data/raw/televersments/` puis indexe |

Les outils en ligne de commande (`python ask.py`, `python indexer.py`,
`python main.py`) restent utilisables : l'API délègue au même code, sans
duplication.

## Écrans (frontend) et branchements RAG

| Maquette | Route | Zone branchée sur le moteur |
| --- | --- | --- |
| Sign in | `/connexion` | démonstration (aucun endpoint d'authentification) |
| Overview | `/` | carte « Documents indexés » ← `GET /api/stats` ; état système ← `GET /api/health` ; champ question → `/assistant` |
| AI assistant | `/assistant` | envoi de question ← `POST /api/ask` (chargement, erreurs, réponse vide, citations `[n]`, rail de sources avec extraits) |
| Knowledge library | `/bibliotheque` | compteurs ← `GET /api/stats` ; « Téléverser » ← `POST /api/upload` ; recherche/filtres/tri/pagination côté client |
| Connections | `/connexions` | bannière de santé ← `GET /api/health` ; « Gérer » ← `POST /api/index` (suivi `GET /api/index`) |
| Security & access | `/securite` | onglets, interrupteurs et sélecteurs interactifs ; « Voir le journal d'audit » → onglet Journal |

## Checklist de test rapide

1. `uvicorn src.api.app:app --port 8000` + `npm run dev` → ouvrir http://localhost:5173
2. Écran Connexion → saisir un e-mail invalide (message d'erreur FR), puis valider → arrivée sur Vue d'ensemble
3. Vue d'ensemble : les4 statistiques s'affichent, le pied de page passe en « Tous les systèmes opérationnels » (vert)
4. Saisir une question dans la carte → redirection vers l'Assistant avec envoi automatique
5. Assistant : chargement animé → réponse + citations cliquables + rail « Sources » avec extraits ; tester avec le backend arrêté (erreur FR + « Réessayer »)
6. Bibliothèque : recherche, onglets, filtres, tri, pagination ; « Téléverser des documents » (.pdf) → toast de succès + indexation lancée
7. Connexions : bannière verte si le backend est joignable ; « Gérer » → état « Indexation en cours » puis toast de fin
8. Sécurité : les 4 onglets, interrupteur SSO, sélecteur de visibilité, « Voir le journal d'audit »
9. Responsive : réduire la fenêtre (< 1180 px le rail Sources devient un panneau ouvrable, < 1020 px la sidebar se réduit en icônes)
