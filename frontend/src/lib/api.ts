/**
 * Couche d'accès API centralisée — toutes les requêtes vers le backend RAG
 * passent par ce module (une seule source de vérité pour l'URL de base,
 * les erreurs réseau/HTTP et les formats de réponse).
 *
 * Base configurable via la variable d'environnement `VITE_API_BASE_URL` :
 *  - vide (défaut) : origine courante, relayée par le proxy Vite vers
 *    http://localhost:8000 (voir vite.config.ts) ;
 *  - `http://localhost:8000` : appel direct (CORS ouvert côté API).
 */
export const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");

/** Erreur métier unique : réseau, délai, HTTP ou détail FastAPI. */
export class ApiError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/* ------------------------------------------------------------------ */
/* Types des réponses API (alignés sur src/api/routes.py)             */
/* ------------------------------------------------------------------ */

export interface AskSource {
  citation: number;
  source: string;
  page: number | null;
  categorie: string | null;
  type: string | null;
  excerpt: string;
  distance: number | null;
}

export interface AskResponse {
  answer: string;
  sources: AskSource[];
}

export interface IndexState {
  state: "idle" | "running" | "done" | "error";
  started_at: string | null;
  finished_at: string | null;
  chunks: number | null;
  error: string | null;
}

export interface StatsResponse {
  documents: number;
  categories: string[];
  chunks: number | null;
  index: IndexState;
}

export interface UploadResponse {
  ok: boolean;
  filename: string;
  categorie: string;
  index: IndexState;
}

/* ------------------------------------------------------------------ */
/* Requête générique                                                  */
/* ------------------------------------------------------------------ */

async function request<T>(
  path: string,
  init: RequestInit = {},
  timeoutMs = 30_000,
): Promise<T> {
  const isJson = typeof init.body === "string";
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        ...(isJson ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (cause) {
    const timedOut =
      cause instanceof DOMException && (cause.name === "TimeoutError" || cause.name === "AbortError");
    throw new ApiError(
      timedOut
        ? "Le serveur ne répond pas (délai dépassé). Réessayez dans un instant."
        : "Impossible de joindre le serveur. Vérifiez que le backend est démarré (port 8000).",
    );
  }

  if (!res.ok) {
    let detail: string | null = null;
    try {
      const body: unknown = await res.json();
      if (body && typeof body === "object" && "detail" in body) {
        const d = (body as { detail: unknown }).detail;
        if (typeof d === "string") detail = d;
      }
    } catch {
      /* corps non JSON : on garde le message générique */
    }
    throw new ApiError(detail ?? `Erreur ${res.status} renvoyée par le serveur.`, res.status);
  }

  try {
    return (await res.json()) as T;
  } catch {
    throw new ApiError("Réponse illisible renvoyée par le serveur.");
  }
}

/* ------------------------------------------------------------------ */
/* Points d'entrée RAG                                                 */
/* ------------------------------------------------------------------ */

export const ragApi = {
  /** Sonde légère : état du backend (aucun modèle chargé). */
  health: (timeoutMs = 5_000) =>
    request<{ status: string }>("/api/health", {}, timeoutMs),

  /** Question → réponse du moteur RAG + sources citées. */
  ask: (question: string, opts: { k?: number; categorie?: string | null } = {}) =>
    request<AskResponse>(
      "/api/ask",
      {
        method: "POST",
        body: JSON.stringify({
          question,
          k: opts.k ?? 6,
          categorie: opts.categorie ?? null,
        }),
      },
      90_000, // génération LLM : délai généreux
    ),

  /** Statistiques du corpus (documents, catégories, chunks, état d'index). */
  stats: (timeoutMs = 8_000) => request<StatsResponse>("/api/stats", {}, timeoutMs),

  /** État de la dernière/demande d'indexation. */
  indexState: () => request<IndexState>("/api/index", {}, 5_000),

  /** Déclenche une ré-indexation complète en arrière-plan. */
  startIndex: () =>
    request<IndexState>("/api/index", { method: "POST" }, 10_000),

  /** Téléverse un document (.pdf/.docx) puis lance l'indexation. */
  upload: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return request<UploadResponse>("/api/upload", { method: "POST", body: form }, 120_000);
  },
};

/** Message d'erreur FR prêt à afficher (ApiError ou erreur inattendue). */
export function messageErreur(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  return "Une erreur inattendue est survenue. Réessayez.";
}
