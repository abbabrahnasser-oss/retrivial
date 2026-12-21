import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Cloud,
  FileText,
  Hash,
  MessageSquare,
  Plus,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { messageErreur, ragApi, type IndexState } from "../lib/api";
import { sourcesDemo, syncDemo } from "../lib/mock";
import { pushToast } from "../lib/toast";
import "./connections.css";

const ICONES_SOURCE = {
  drive: Cloud,
  sharepoint: FileText,
  notion: Hash,
  slack: MessageSquare,
} as const;

/** Écran « Connexions » : santé des sources, cartes, activité de synchronisation. */
export default function Connections() {
  const navigate = useNavigate();
  const [sante, setSante] = useState<"ok" | "hs" | "inconnu">("inconnu");
  const [indexEtat, setIndexEtat] = useState<IndexState | null>(null);
  const [synchronisation, setSynchronisation] = useState(false);
  const minuteur = useRef<number | null>(null);

  const sonder = useCallback(() => {
    ragApi
      .health()
      .then(() => setSante("ok"))
      .catch(() => setSante("hs"));
    ragApi
      .indexState()
      .then(setIndexEtat)
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    sonder();
    return () => {
      if (minuteur.current) window.clearTimeout(minuteur.current);
    };
  }, [sonder]);

  /** Surveille l'état d'indexation jusqu'à la fin (polling léger). */
  function surveiller() {
    if (minuteur.current) window.clearTimeout(minuteur.current);
    minuteur.current = window.setTimeout(async () => {
      try {
        const etat = await ragApi.indexState();
        setIndexEtat(etat);
        if (etat.state === "running") {
          surveiller();
        } else if (etat.state === "done") {
          setSynchronisation(false);
          pushToast(
            `Synchronisation terminée — ${etat.chunks ?? "?"} chunks indexés.`,
            "success",
            6000,
          );
        } else if (etat.state === "error") {
          setSynchronisation(false);
          pushToast(`Échec de la synchronisation : ${etat.error ?? "erreur inconnue"}`, "error", 8000);
        }
      } catch {
        surveiller();
      }
    }, 2_000);
  }

  async function synchroniser(nom: string) {
    if (synchronisation) return;
    setSynchronisation(true);
    try {
      const etat = await ragApi.startIndex();
      setIndexEtat(etat);
      pushToast(`Synchronisation de « ${nom} » lancée — indexation complète en cours…`, "info", 5000);
      surveiller();
    } catch (err) {
      setSynchronisation(false);
      pushToast(messageErreur(err), "error", 6000);
    }
  }

  const enCours = synchronisation || indexEtat?.state === "running";

  const banniere =
    sante === "hs"
      ? {
          ton: "erreur" as const,
          titre: "Impossible de joindre l'API",
          detail: "Vérifiez que le backend est démarré sur le port 8000.",
          droite: "Santé des sources non vérifiée",
        }
      : enCours
        ? {
            ton: "info" as const,
            titre: "Synchronisation en cours",
            detail: "L'index des connaissances est en cours de reconstruction.",
            droite: "Vérification des sources…",
          }
        : indexEtat?.state === "done"
          ? {
              ton: "ok" as const,
              titre: "Toutes les sources sont en bonne santé",
              detail: "Dernière synchronisation réussie — index à jour.",
              droite: `Terminée à ${heureCourte(indexEtat.finished_at)}`,
            }
          : {
              ton: "ok" as const,
              titre: "Toutes les sources sont en bonne santé",
              detail: "Dernière synchronisation réussie il y a 12 minutes.",
              droite: "Dernière vérification : aujourd'hui à 9 h 42",
            };

  return (
    <div className="page page--connections">
      <header className="page-head">
        <h1>Connectez vos connaissances</h1>
        <button
          className="btn btn--primary"
          onClick={() => pushToast("Les connecteurs externes seront bientôt disponibles.", "info")}
        >
          <Plus size={15} />
          Ajouter une connexion
        </button>
      </header>

      {/* Bannière de santé (branchée sur /api/health + /api/index) */}
      <section className={`conn-banner conn-banner--${banniere.ton}`}>
        <span className="conn-banner-icone">
          <ShieldCheck size={19} />
        </span>
        <div className="conn-banner-texte">
          <p className="conn-banner-titre">{banniere.titre}</p>
          <p className="conn-banner-detail">{banniere.detail}</p>
        </div>
        <span className="conn-banner-droite">
          {enCours && <RefreshCw size={14} className="spin" />}
          {banniere.droite}
        </span>
      </section>

      {/* Sources connectées */}
      <div className="conn-section-head">
        <h2>Sources connectées</h2>
        <span className="conn-section-count">4 sources connectées</span>
      </div>

      <section className="conn-grid">
        {sourcesDemo.map((s) => {
          const Icone = ICONES_SOURCE[s.icone];
          return (
            <article className="conn-card" key={s.id}>
              <div className="conn-card-head">
                <span className={`conn-tile conn-tile--${s.teinte}`}>
                  <Icone size={19} />
                </span>
                <div className="conn-card-titre">
                  <p className="conn-nom">{s.nom}</p>
                  <p className="conn-sous">{s.sousTitre}</p>
                </div>
                <span className="badge badge--green conn-badge">
                  <span className="dot" /> Connecté
                </span>
              </div>
              <hr className="conn-divider" />
              <p className="conn-count">{s.compte}</p>
              <div className="conn-bottom">
                <div className="conn-lignes">
                  <p className="conn-ligne">{s.derniere}</p>
                  <p className="conn-ligne conn-ligne--cadence">
                    <RefreshCw size={12} />
                    {s.cadence}
                  </p>
                </div>
                <button
                  className="conn-manage"
                  disabled={enCours}
                  onClick={() => void synchroniser(s.nom)}
                >
                  {enCours ? "Synchronisation…" : "Gérer"}
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {/* Activité de synchronisation */}
      <section className="card conn-sync-card">
        <header className="conn-sync-head">
          <div className="conn-sync-head-left">
            <h3>Activité de synchronisation récente</h3>
            {indexEtat?.state === "running" && (
              <span className="badge badge--blue">
                <span className="dot" /> Indexation en cours
              </span>
            )}
            {indexEtat?.state === "done" && (
              <span className="badge badge--green">
                <Check size={12} /> {indexEtat.chunks ?? "?"} chunks indexés
              </span>
            )}
            {indexEtat?.state === "error" && (
              <span className="badge badge--amber">
                <span className="dot" /> Échec de l'indexation
              </span>
            )}
          </div>
          <button className="link-btn" onClick={() => navigate("/securite")}>
            Voir toute l'activité <ArrowUpRight size={13} />
          </button>
        </header>

        <div className="conn-sync-rows">
          {syncDemo.map((r) => (
            <div className="conn-sync-row" key={r.nom}>
              <span className="conn-sync-cell1">
                <CheckCircle2 size={16} className="conn-sync-check" />
                <span className="conn-sync-nom">{r.nom}</span>
              </span>
              <span className="conn-sync-details">{r.details}</span>
              <span className={`conn-sync-statut conn-sync-statut--${r.statut}`}>
                {r.statut === "termine" ? "Terminé" : "En cours"}
              </span>
              <span className="conn-sync-date">{r.date}</span>
            </div>
          ))}
          {enCours && (
            <div className="conn-sync-row conn-sync-row--live">
              <span className="conn-sync-cell1">
                <RefreshCw size={15} className="spin conn-sync-check--live" />
                <span className="conn-sync-nom">Indexation complète du corpus</span>
              </span>
              <span className="conn-sync-details">
                {indexEtat?.started_at
                  ? `Démarrée à ${heureCourte(indexEtat.started_at)}`
                  : "Démarrage…"}
              </span>
              <span className="conn-sync-statut conn-sync-statut--encours">En cours</span>
              <span className="conn-sync-date">—</span>
            </div>
          )}
        </div>
      </section>

      <p className="conn-footnote">
        Les synchronisations automatiques s'exécutent toutes les 30 minutes ; lancez-en une
        à tout moment depuis « Gérer ».
      </p>
    </div>
  );
}

function heureCourte(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return `${String(d.getHours()).padStart(2, "0")} h ${String(d.getMinutes()).padStart(2, "0")}`;
}
