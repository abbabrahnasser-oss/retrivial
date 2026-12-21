/** Mini-store de notifications (toasts) partagé par toutes les pages. */

export type ToastTone = "info" | "success" | "error";

export interface Toast {
  id: number;
  text: string;
  tone: ToastTone;
}

let seq = 0;
const toasts: Toast[] = [];
const listeners = new Set<(items: Toast[]) => void>();

function emit(): void {
  const snapshot = [...toasts];
  for (const listener of listeners) listener(snapshot);
}

/** Affiche une notification temporisée (texte en français). */
export function pushToast(text: string, tone: ToastTone = "info", durationMs = 4_500): void {
  const toast: Toast = { id: ++seq, text, tone };
  toasts.push(toast);
  emit();
  window.setTimeout(() => {
    const i = toasts.indexOf(toast);
    if (i >= 0) toasts.splice(i, 1);
    emit();
  }, durationMs);
}

/** S'abonne à la liste des toasts (retourne la fonction de désabonnement). */
export function subscribeToasts(listener: (items: Toast[]) => void): () => void {
  listeners.add(listener);
  listener([...toasts]);
  return () => {
    listeners.delete(listener);
  };
}
