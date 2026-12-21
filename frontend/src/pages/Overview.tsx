import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  CheckCircle2,
  FileText,
  MessageSquareText,
  Plug,
  Sparkles,
  Target,
} from "lucide-react";
import { ragApi } from "../lib/api";
import { activiteDemo, recentsDemo, statsDemo } from "../lib/mock";
import "./overview.css";

const ICONES = {
  file: FileText,
  message: MessageSquareText,
  plug: Plug,
  target: Target,
} as const;

/** Écran « Vue d'ensemble » : salutation, question RAG, statistiques, activité. */
export default function Overview() {
  const navigate = useNavigate();
  const [question, setQuestion] = useState("");
  const [sante, setSante] = useState<"ok" | "hs" | "inconnu">("inconnu");
  const [nbDocuments, setNbDocuments] = useState<number | null>(null);

  // Sonde de santé + statistiques réelles du corpus (repli = valeurs maquette).
  useEffect(() => {
    let vivant = true;
    ragApi
      .health()
      .then(() => vivant && setSante("ok"))
      .catch(() => vivant && setSante("hs"));
    ragApi
      .stats()
      .then((s) => vivant && setNbDocuments(s.documents))
      .catch(() => undefined);
    return () => {
      vivant = false;
    };
  }, []);

  function envoyer(e: FormEvent) {
    e.preventDefault();
    const q = question.trim();
    navigate("/assistant", { state: q ? { question: q } : undefined });
  }

  const statutSysteme =
    sante === "ok"
      ? { texte: "Tous les systèmes opérationnels", classe: "ok" }
      : sante === "hs"
        ? { texte: "Backend hors ligne — démarrez l'API sur le port 8000", classe: "hs" }
        : { texte: "Vérification du système…", classe: "ok" };

  return (
    <div className="page page--overview">
      <header className="page-head">
        <div>
          <p className="eyebrow">Votre espace de travail</p>
          <h1>Bonjour, Nasser</h1>
          <p className="page-sub">Les connaissances de votre entreprise. Une réponse claire.</p>
        </div>
        <button className="btn" onClick={() => navigate("/bibliotheque")}>
          Voir la bibliothèque
          <ArrowUpRight size={15} />
        </button>
      </header>

      {/* Question RAG */}
      <section className="ask-card">
        <div className="ask-head">
          <span className="ask-logo" aria-hidden>
            <Sparkles size={14} strokeWidth={2.4} />
          </span>
          <div>
            <h2>Posez une question sur vos documents</h2>
            <p>Interrogez vos connaissances avec des réponses sourcées et citées.</p>
          </div>
        </div>
        <form className="ask-form" onSubmit={envoyer}>
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Que souhaitez-vous savoir ?"
            aria-label="Posez une question sur vos documents"
          />
          <button type="submit" className="ask-send" aria-label="Envoyer la question">
            <ArrowUpRight size={17} />
          </button>
        </form>
      </section>

      {/* Statistiques */}
      <section className="stats-grid" aria-label="Statistiques">
        {statsDemo.map((s) => {
          const Icone = ICONES[s.icone];
          const valeur = s.cle === "documents" && nbDocuments !== null ? String(nbDocuments) : s.valeur;
          return (
            <article className="stat-card" key={s.cle}>
              <div className="stat-icone" aria-hidden>
                <Icone size={18} strokeWidth={1.8} />
              </div>
              <p className="stat-libelle">{s.libelle}</p>
              <p className="stat-valeur">{valeur}</p>
              <p className={`stat-note stat-note--${s.noteTone}`}>{s.note}</p>
            </article>
          );
        })}
      </section>

      {/* Documents récents + activité */}
      <div className="overview-grid">
        <section className="card recent-card">
          <header className="recent-head">
            <h3 className="card-title">Documents récemment mis à jour</h3>
            <button className="link-btn" onClick={() => navigate("/bibliotheque")}>
              Voir tout
            </button>
          </header>
          <div className="recent-table">
            <div className="recent-row recent-row--head">
              <span>Document</span>
              <span>Collection</span>
              <span>Modifié</span>
            </div>
            {recentsDemo.map((d) => (
              <div className="recent-row" key={d.nom}>
                <span className="rd-doc">
                  <span className={`rd-icon rd-icon--${d.type}`}>
                    {d.type === "pdf" ? <FileText size={13} /> : <span>N</span>}
                  </span>
                  <span className="rd-text">
                    <span className="rd-nom">{d.nom}</span>
                    <span className="rd-meta">{d.meta}</span>
                  </span>
                </span>
                <span className="rd-coll">{d.collection}</span>
                <span className="rd-date">{d.modifie}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card activity-card">
          <header className="activity-head">
            <h3 className="card-title">Activité récente</h3>
          </header>
          <div className="activity-list">
            {activiteDemo.map((a, i) => (
              <div className="activity-row" key={i}>
                <span className={`activity-dot activity-dot--${a.pastille}`} />
                <span className="activity-text">
                  <span className="activity-titre">{a.titre}</span>
                  <span className="activity-detail">{a.detail}</span>
                </span>
                <span className="activity-heure">{a.heure}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Pied de page : état du système (branché sur /api/health) */}
      <footer className="overview-footer">
        <span className={`systeme systeme--${statutSysteme.classe}`}>
          <CheckCircle2 size={15} />
          {statutSysteme.texte}
        </span>
        <span className="sync-note">Dernière synchronisation de l'espace : aujourd'hui à 9 h 42</span>
      </footer>
    </div>
  );
}
