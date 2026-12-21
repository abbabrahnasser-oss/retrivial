import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  FileText,
  FolderOpen,
  MessageSquarePlus,
  PanelRightOpen,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";
import { messageErreur, ragApi, type AskSource } from "../lib/api";
import { conversationsDemo, demoConversation, sourcePreviewDemo } from "../lib/mock";
import { pushToast } from "../lib/toast";
import "./assistant.css";

/* ------------------------------------------------------------------ */
/* Modèle de messages                                                  */
/* ------------------------------------------------------------------ */

type Msg =
  | { id: string; role: "user"; texte: string }
  | { id: string; role: "assistant"; kind: "demo" }
  | { id: string; role: "assistant"; kind: "reponse"; texte: string; sources: AskSource[] }
  | { id: string; role: "assistant"; kind: "erreur"; texte: string }
  | { id: string; role: "assistant"; kind: "chargement" };

interface Conv {
  id: string;
  titre: string;
  meta: string;
  groupe: "aujourdhui" | "hier";
}

let seq = 0;
const uid = () => `m${++seq}`;

const DEMO_MSGS: Msg[] = [
  { id: "d1", role: "user", texte: demoConversation.question },
  { id: "d2", role: "assistant", kind: "demo" },
];

const SUGGESTIONS = [
  "Quelles sont nos priorités produit pour le T4 ?",
  "Résume la charte de marque",
  "Quelles sont les limites de débit de l'API ?",
];

const sourceTitre = (s: AskSource) => s.source;

/* ------------------------------------------------------------------ */
/* Écran Assistant IA                                                  */
/* ------------------------------------------------------------------ */

export default function Assistant() {
  const location = useLocation();

  const [conversations, setConversations] = useState<Conv[]>([
    { id: "priorites", titre: demoConversation.titre, meta: "3 sources · Produit", groupe: "aujourdhui" },
    ...conversationsDemo.aujourdhui.slice(1).map((c, i) => ({
      id: `c${i}`,
      titre: c.titre,
      meta: c.meta,
      groupe: "aujourdhui" as const,
    })),
    ...conversationsDemo.hier.map((c, i) => ({
      id: `h${i}`,
      titre: c.titre,
      meta: c.meta,
      groupe: "hier" as const,
    })),
  ]);
  const [activeId, setActiveId] = useState("priorites");
  const [messagesParConv, setMessagesParConv] = useState<Record<string, Msg[]>>({
    priorites: DEMO_MSGS,
  });
  const [saisie, setSaisie] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [sourcesActives, setSourcesActives] = useState<AskSource[] | null>(null);
  const [sourceSel, setSourceSel] = useState(0);
  const [railOuvert, setRailOuvert] = useState(false);

  const compteurNouvelles = useRef(0);
  const dernieresQuestions = useRef<Record<string, string>>({});
  const traiteEtat = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const messages = messagesParConv[activeId] ?? [];
  const convActive = conversations.find((c) => c.id === activeId);
  const demoActive = activeId === "priorites";

  const sources: AskSource[] | null = sourcesActives ?? (demoActive ? demoSources() : null);
  const nbSources = sources?.length ?? 0;
  const estDemo = sourcesActives === null && demoActive;

  /* Question transmise depuis la Vue d'ensemble */
  useEffect(() => {
    const etat = location.state as { question?: string } | null;
    if (etat?.question && !traiteEtat.current) {
      traiteEtat.current = true;
      void envoyer(etat.question);
    }
  }, [location.state]);

  /* Défilement automatique vers le bas */
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, enCours]);

  function majMessages(convId: string, maj: (liste: Msg[]) => Msg[]) {
    setMessagesParConv((prev) => {
      const liste = prev[convId] ?? [];
      return { ...prev, [convId]: maj(liste) };
    });
  }

  async function envoyer(question: string) {
    const q = question.trim();
    if (!q || enCours) return;

    const convId = activeId;
    dernieresQuestions.current[convId] = q;
    setSaisie("");
    setEnCours(true);
    const chargeId = uid();
    majMessages(convId, (liste) => [
      ...liste,
      { id: uid(), role: "user", texte: q },
      { id: chargeId, role: "assistant", kind: "chargement" },
    ]);

    try {
      const res = await ragApi.ask(q);
      if (!res.answer || !res.answer.trim()) {
        majMessages(convId, (liste) =>
          liste.map((m) =>
            m.id === chargeId
              ? {
                  id: chargeId,
                  role: "assistant",
                  kind: "erreur",
                  texte:
                    "Le moteur n'a renvoyé aucune réponse. Reformulez votre question ou vérifiez que des documents sont indexés.",
                }
              : m,
          ),
        );
      } else {
        majMessages(convId, (liste) =>
          liste.map((m) =>
            m.id === chargeId
              ? { id: chargeId, role: "assistant", kind: "reponse", texte: res.answer, sources: res.sources }
              : m,
          ),
        );
        if (res.sources.length > 0) {
          setSourcesActives(res.sources);
          setSourceSel(0);
        }
      }
    } catch (err) {
      majMessages(convId, (liste) =>
        liste.map((m) =>
          m.id === chargeId
            ? { id: chargeId, role: "assistant", kind: "erreur", texte: messageErreur(err) }
            : m,
        ),
      );
    } finally {
      setEnCours(false);
    }
  }

  function soumettre(e: FormEvent) {
    e.preventDefault();
    void envoyer(saisie);
  }

  function nouvelleConversation() {
    const id = `nouvelle-${++compteurNouvelles.current}`;
    setConversations((prev) => [
      { id, titre: "Nouvelle conversation", meta: "Aucune source", groupe: "aujourdhui" },
      ...prev,
    ]);
    setActiveId(id);
    setSourcesActives(null);
  }

  function regenerer() {
    const q =
      dernieresQuestions.current[activeId] ??
      (activeId === "priorites" ? demoConversation.question : undefined);
    if (q) void envoyer(q);
  }

  /* ---------------------------------------------------------------- */

  const aujourdhui = conversations.filter((c) => c.groupe === "aujourdhui");
  const hier = conversations.filter((c) => c.groupe === "hier");

  return (
    <div className="assistant">
      {/* ------------------------- Liste des conversations */}
      <aside className="conv-panel">
        <button className="btn new-conv" onClick={nouvelleConversation}>
          <MessageSquarePlus size={15} />
          Nouvelle conversation
        </button>

        <div className="conv-scroll">
          <p className="conv-label">Aujourd'hui</p>
          {aujourdhui.map((c) => (
            <ConvItem
              key={c.id}
              conv={c}
              active={c.id === activeId}
              onChoisir={() => {
                setActiveId(c.id);
                setSourcesActives(null);
              }}
            />
          ))}
          <p className="conv-label">Hier</p>
          {hier.map((c) => (
            <ConvItem
              key={c.id}
              conv={c}
              active={c.id === activeId}
              onChoisir={() => {
                setActiveId(c.id);
                setSourcesActives(null);
              }}
            />
          ))}
        </div>
      </aside>

      {/* ------------------------- Fil de discussion */}
      <section className="chat-panel">
        <div className="chat-scroll" ref={scrollRef}>
          <header className="chat-head">
            <div className="chat-head-left">
              <h2>{convActive?.titre ?? "Conversation"}</h2>
              {demoActive && <span className="badge badge--green chat-badge">
                <Check size={12} /> 3 sources
              </span>}
              {!demoActive && nbSources > 0 && (
                <span className="badge badge--green chat-badge">
                  <Check size={12} /> {nbSources} source{nbSources > 1 ? "s" : ""}
                </span>
              )}
            </div>
            <button
              className="sources-toggle"
              onClick={() => setRailOuvert(true)}
              aria-label="Afficher les sources"
            >
              <PanelRightOpen size={14} />
              Sources ({nbSources})
            </button>
          </header>

          {demoActive && (
            <div className="chat-tag">
              <FolderOpen size={13} />
              {demoConversation.etiquette}
            </div>
          )}

          <div className="chat-messages">
            {messages.length === 0 && !enCours && (
              <div className="chat-vide">
                <span className="chat-vide-icone" aria-hidden>
                  <Sparkles size={20} />
                </span>
                <p className="chat-vide-titre">Posez une question pour démarrer</p>
                <p className="chat-vide-sub">
                  L'assistant répond à partir de vos documents indexés, avec citations.
                </p>
                <div className="chat-suggestions">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} className="chat-suggestion" onClick={() => void envoyer(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m) => {
              if (m.role === "user") {
                return (
                  <div className="msg-user" key={m.id}>
                    {m.texte}
                  </div>
                );
              }
              if (m.kind === "chargement") {
                return (
                  <div className="msg-assistant" key={m.id}>
                    <div className="msg-head">
                      <span className="msg-brand">NEXORA</span>
                      <span className="badge badge--blue msg-badge">Recherche en cours…</span>
                    </div>
                    <div className="msg-loading" aria-label="Génération en cours">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                );
              }
              if (m.kind === "erreur") {
                return (
                  <div className="msg-assistant" key={m.id}>
                    <div className="msg-head">
                      <span className="msg-brand">NEXORA</span>
                      <span className="badge badge--amber msg-badge">Erreur</span>
                    </div>
                    <div className="msg-erreur">
                      <p>{m.texte}</p>
                      <button className="btn btn--sm" onClick={regenerer}>
                        <RefreshCw size={13} /> Réessayer
                      </button>
                    </div>
                  </div>
                );
              }
              if (m.kind === "demo") {
                return <DemoAnswer key={m.id} onRegenerer={regenerer} />;
              }
              return (
                <ApiAnswer
                  key={m.id}
                  texte={m.texte}
                  sources={m.sources}
                  onVoirSource={(i) => {
                    setSourcesActives(m.sources);
                    setSourceSel(i);
                    setRailOuvert(true);
                  }}
                  onRegenerer={regenerer}
                />
              );
            })}
          </div>
        </div>

        {/* ------------------------- Composeur */}
        <div className="chat-bottom">
          <form className="composer" onSubmit={soumettre}>
            <input
              value={saisie}
              onChange={(e) => setSaisie(e.target.value)}
              placeholder="Posez une question de suivi…"
              aria-label="Question de suivi"
            />
            <div className="composer-row">
              <div className="composer-left">
                <button
                  type="button"
                  className="composer-icon"
                  aria-label="Joindre un fichier"
                  onClick={() => pushToast("Le téléversement depuis l'assistant sera bientôt disponible.", "info")}
                >
                  <FileText size={16} />
                </button>
                <span className="composer-chip">
                  <FolderOpen size={13} />
                  Produit &amp; ingénierie
                  <ChevronDown size={13} />
                </span>
              </div>
              <button
                type="submit"
                className="composer-send"
                disabled={!saisie.trim() || enCours}
                aria-label="Envoyer"
              >
                <ArrowUpRight size={17} />
              </button>
            </div>
          </form>
          <p className="composer-note">Les réponses s'appuient sur vos documents indexés.</p>
        </div>
      </section>

      {/* ------------------------- Rail des sources */}
      <aside className={`sources-panel${railOuvert ? " open" : ""}`} aria-label="Sources">
        <header className="sp-head">
          <div className="sp-head-left">
            <h3>Sources</h3>
            <span className="sp-count">{nbSources}</span>
          </div>
          <button className="icon-btn sp-close" aria-label="Fermer les sources" onClick={() => setRailOuvert(false)}>
            <X size={16} />
          </button>
        </header>
        <p className="sp-sub">Extrait directement lié à cette réponse.</p>

        {sources && sources.length > 0 ? (
          <>
            <div className="sp-cards">
              {sources.map((s, i) => {
                const a = afficherSource(s, i, estDemo);
                return (
                  <button
                    key={`${s.citation}-${i}`}
                    className={`sp-card${i === sourceSel ? " active" : ""}`}
                    onClick={() => setSourceSel(i)}
                  >
                    <span className="sp-num">{s.citation}</span>
                    <span className="sp-card-text">
                      <span className="sp-card-titre">{a.titre}</span>
                      <span className="sp-card-meta">{a.meta}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="sp-label">Aperçu de la source</p>
            {(() => {
              const a = afficherSource(sources[sourceSel], sourceSel, estDemo);
              return (
                <div className="sp-preview">
                  <div className="sp-preview-head">
                    <span className="sp-preview-titre">{a.titre}</span>
                    <span className="sp-preview-pages">{a.pages}</span>
                  </div>
                  {a.section && <p className="sp-preview-section">{a.section}</p>}
                  <hr className="sp-divider" />
                  <p className="sp-label sp-label--in">Extrait</p>
                  <blockquote className="sp-quote">{a.extrait}</blockquote>
                  <p className="sp-preview-pied">{a.pied}</p>
                </div>
              );
            })()}

            <footer className="sp-footer">
              <ShieldCheck size={14} />
              <span>Sources vérifiées par l'espace de travail</span>
            </footer>
          </>
        ) : (
          <div className="sp-vide">
            <ShieldCheck size={18} />
            <p>Aucune source à afficher pour l'instant.</p>
            <span>Posez une question : les extraits cités apparaîtront ici.</span>
          </div>
        )}
      </aside>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sous-composants                                                     */
/* ------------------------------------------------------------------ */

function ConvItem({ conv, active, onChoisir }: { conv: Conv; active: boolean; onChoisir: () => void }) {
  return (
    <button className={`conv-item${active ? " active" : ""}`} onClick={onChoisir}>
      <span className="conv-titre">{conv.titre}</span>
      <span className="conv-meta">{conv.meta}</span>
    </button>
  );
}

/** Bloc de réponse initial (contenu fidèle à la maquette). */
function DemoAnswer({ onRegenerer }: { onRegenerer: () => void }) {
  const texteComplet = [
    demoConversation.accroche,
    demoConversation.intro,
    ...demoConversation.priorites.map((p) => `${p.titre}. ${p.texte}`),
  ].join("\n\n");

  return (
    <div className="msg-assistant">
      <div className="msg-head">
        <span className="msg-brand">NEXORA</span>
        <span className="badge msg-badge msg-badge--green">
          <Check size={12} /> 3 sources
        </span>
      </div>

      <h3 className="msg-accroche">{demoConversation.accroche}</h3>
      <p className="msg-intro">{demoConversation.intro}</p>

      <div className="priorites">
        {demoConversation.priorites.map((p) => (
          <div className="priorite" key={p.n}>
            <span className="priorite-num">{p.n}</span>
            <div className="priorite-texte">
              <p className="priorite-titre">{p.titre}</p>
              <p className="priorite-desc">{p.texte}</p>
            </div>
            <span className="priorite-citation">{p.citations}</span>
          </div>
        ))}
      </div>

      <AnswerFooter nbSources={3} texte={texteComplet} onRegenerer={onRegenerer} />
    </div>
  );
}

/** Réponse issue de l'API : citations [n] colorées + extraits cliquables. */
function ApiAnswer({
  texte,
  sources,
  onVoirSource,
  onRegenerer,
}: {
  texte: string;
  sources: AskSource[];
  onVoirSource: (index: number) => void;
  onRegenerer: () => void;
}) {
  const paragraphes = texte.split(/\n{2,}/).filter((p) => p.trim());

  return (
    <div className="msg-assistant">
      <div className="msg-head">
        <span className="msg-brand">NEXORA</span>
        <span className="badge msg-badge msg-badge--green">
          <Check size={12} /> {sources.length} source{sources.length > 1 ? "s" : ""}
        </span>
      </div>

      <div className="msg-reponse">
        {paragraphes.map((p, i) => (
          <p key={i}>{colorerCitations(p, sources, onVoirSource)}</p>
        ))}
      </div>

      {sources.length > 0 && (
        <div className="msg-sources">
          <p className="msg-sources-label">Sources</p>
          <div className="msg-sources-chips">
            {sources.map((s, i) => (
              <button key={i} className="msg-chip" onClick={() => onVoirSource(i)}>
                <FileText size={13} />
                <span>
                  {sourceTitre(s)}
                  {s.page != null ? ` · p. ${s.page}` : ""}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <AnswerFooter nbSources={sources.length} texte={texte} onRegenerer={onRegenerer} />
    </div>
  );
}

/** Pied de réponse : actions (copie, régénération, retour) + mention. */
function AnswerFooter({
  nbSources,
  texte,
  onRegenerer,
}: {
  nbSources: number;
  texte: string;
  onRegenerer: () => void;
}) {
  return (
    <div className="msg-actions">
      <div className="msg-actions-left">
        <button
          className="msg-action"
          aria-label="Copier la réponse"
          onClick={() => {
            void navigator.clipboard?.writeText(texte);
            pushToast("Réponse copiée dans le presse-papiers.", "success");
          }}
        >
          <Copy size={15} />
        </button>
        <button className="msg-action" aria-label="Régénérer" onClick={onRegenerer}>
          <RefreshCw size={15} />
        </button>
        <button className="msg-action" aria-label="Réponse utile" onClick={() => pushToast("Merci pour votre retour !", "success")}>
          <ThumbsUp size={15} />
        </button>
        <button className="msg-action" aria-label="Réponse à améliorer" onClick={() => pushToast("Merci, votre retour est enregistré.", "info")}>
          <ThumbsDown size={15} />
        </button>
      </div>
      <span className="msg-note">Réponse générée à partir de {nbSources} source{nbSources > 1 ? "s" : ""}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function demoSources(): AskSource[] {
  return demoConversation.sources.map((s) => ({
    citation: s.n,
    source: s.titre,
    page: s.n === 1 ? 8 : null,
    categorie: demoConversation.etiquette,
    type: "pdf",
    excerpt:
      s.n === 1
        ? sourcePreviewDemo.citation
        : `Extrait du document « ${s.titre} » — passage sélectionné par le moteur RAG pour étayer la réponse.`,
    distance: null,
  }));
}

function metaSource(s: AskSource): string {
  const bits: string[] = [];
  if (s.page != null) bits.push(`Page ${s.page}`);
  bits.push("Mis à jour récemment");
  return bits.join(" · ");
}

interface SourceAffichee {
  titre: string;
  meta: string;
  pages: string;
  section: string | null;
  extrait: string;
  pied: string;
}

/** Adaptation d'une source API (ou démo) à l'affichage du rail. */
function afficherSource(s: AskSource, index: number, estDemo: boolean): SourceAffichee {
  if (estDemo) {
    const d = demoConversation.sources[index];
    const premier = index === 0;
    return {
      titre: premier ? sourcePreviewDemo.titre : d.titre,
      meta: d.meta,
      pages: premier ? sourcePreviewDemo.pages : "Extrait",
      section: premier ? sourcePreviewDemo.section : demoConversation.etiquette,
      extrait: s.excerpt,
      pied: premier ? sourcePreviewDemo.pied : `${demoConversation.etiquette} · PDF`,
    };
  }
  return {
    titre: s.source.replace(/\.[^.]+$/, ""),
    meta: metaSource(s),
    pages: s.page != null ? `Page ${s.page}` : "Extrait",
    section: s.categorie,
    extrait: s.excerpt,
    pied: [s.categorie, s.type?.toUpperCase()].filter(Boolean).join(" · ") || "Document indexé",
  };
}

/** Colourise les citations [n] d'une réponse en liens cliquables. */
function colorerCitations(
  texte: string,
  sources: AskSource[],
  onVoirSource: (i: number) => void,
): ReactNode[] {
  const morceaux = texte.split(/(\[\d+(?:\s*,\s*\d+)*\])/g);
  return morceaux.map((m, i) => {
    const match = m.match(/^\[(\d+(?:\s*,\s*\d+)*)\]$/);
    if (!match) return <span key={i}>{m}</span>;
    const nums = match[1].split(",").map((n) => parseInt(n.trim(), 10));
    const idx = sources.findIndex((s) => s.citation === nums[0]);
    return (
      <button
        key={i}
        className="citation"
        disabled={idx < 0}
        onClick={() => idx >= 0 && onVoirSource(idx)}
        title={idx >= 0 ? `Voir la source ${nums[0]}` : undefined}
      >
        {m}
      </button>
    );
  });
}
