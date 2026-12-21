import { useState } from "react";
import { Check, CheckCircle2, Lock, Shield, ShieldCheck, UserPlus } from "lucide-react";
import { journalDemo, membresDemo } from "../lib/mock";
import { pushToast } from "../lib/toast";
import "./security.css";

type Onglet = "auth" | "membres" | "permissions" | "journal";

const ONGLETS: [Onglet, string][] = [
  ["auth", "Authentification"],
  ["membres", "Membres"],
  ["permissions", "Permissions"],
  ["journal", "Journal d'audit"],
];

const CONTROLES = [
  "SSO SAML imposé",
  "Permissions des sources synchronisées",
  "Journal d'audit activé",
  "Chiffrement au repos et en transit",
];

const ACTIVITE_SECURITE = [
  {
    evenement: "Connexion SSO réussie",
    acteur: "nasseryaya18@gmail.com",
    ressource: "Microsoft Entra ID",
    date: "Aujourd'hui, 9 h 41",
  },
  {
    evenement: "Permissions de collection mises à jour",
    acteur: "sarah.chen@acme.com",
    ressource: "Produit & ingénierie",
    date: "Aujourd'hui, 9 h 15",
  },
];

/** Écran « Sécurité et accès » : onglets, authentification, contrôles, journal. */
export default function Security() {
  const [onglet, setOnglet] = useState<Onglet>("auth");
  const [exigerSso, setExigerSso] = useState(true);
  const [visibilite, setVisibilite] = useState("invites");

  return (
    <div className="page page--security">
      <header className="page-head">
        <h1>Sécurité et accès</h1>
      </header>

      <nav className="sec-tabs" aria-label="Sections de sécurité">
        {ONGLETS.map(([cle, label]) => (
          <button
            key={cle}
            className={`sec-tab${onglet === cle ? " active" : ""}`}
            onClick={() => setOnglet(cle)}
          >
            {label}
          </button>
        ))}
      </nav>

      {onglet === "auth" && (
        <div className="sec-grid">
          {/* Authentification */}
          <article className="card sec-card sec-card--auth">
            <header className="sec-card-head">
              <Lock size={17} />
              <div>
                <h2>Authentification</h2>
                <p>Sécurisez la connexion de votre équipe à NEXORA.</p>
              </div>
            </header>
            <hr className="sec-divider" />

            <div className="sec-row">
              <div className="sec-row-texte">
                <p className="sec-row-titre">Authentification unique (SAML)</p>
                <p className="sec-row-sub">Connecté à Microsoft Entra ID</p>
              </div>
              <div className="sec-row-actions">
                <span className="badge badge--green">
                  <span className="dot" /> Connecté
                </span>
                <button
                  className="sec-btn"
                  onClick={() => pushToast("La configuration SSO sera bientôt disponible.", "info")}
                >
                  Configurer
                </button>
              </div>
            </div>
            <hr className="sec-divider" />

            <div className="sec-row">
              <div className="sec-row-texte">
                <p className="sec-row-titre">Exiger le SSO pour tous les membres</p>
                <p className="sec-row-sub">
                  Les membres doivent s'authentifier auprès de votre fournisseur d'identité.
                </p>
              </div>
              <button
                className={`sec-toggle${exigerSso ? " on" : ""}`}
                role="switch"
                aria-checked={exigerSso}
                aria-label="Exiger le SSO pour tous les membres"
                onClick={() => setExigerSso((v) => !v)}
              >
                <span className="sec-toggle-thumb" />
              </button>
            </div>
          </article>

          {/* Espace protégé */}
          <article className="card sec-card">
            <header className="sec-card-head">
              <span className="sec-tile">
                <ShieldCheck size={19} />
              </span>
              <div>
                <h2>Espace protégé</h2>
                <p>Tous les contrôles recommandés sont activés.</p>
              </div>
            </header>

            <ul className="sec-checklist">
              {CONTROLES.map((c) => (
                <li key={c}>
                  <Check size={15} />
                  {c}
                </li>
              ))}
            </ul>
          </article>

          {/* Accès aux connaissances */}
          <article className="card sec-card">
            <header className="sec-card-head">
              <Shield size={17} />
              <div>
                <h2>Accès aux connaissances</h2>
                <p>Les permissions de sources s'appliquent à chaque recherche et réponse.</p>
              </div>
            </header>
            <hr className="sec-divider" />

            <div className="sec-row">
              <div className="sec-row-texte">
                <p className="sec-row-titre">Recherche sensible aux permissions</p>
                <p className="sec-row-sub">
                  Ne récupère que les documents auxquels un membre est autorisé à accéder.
                </p>
              </div>
              <span className="badge badge--gray sec-badge-fixe">Toujours actif</span>
            </div>
            <hr className="sec-divider" />

            <div className="sec-row sec-row--select">
              <p className="sec-row-label">Visibilité par défaut des collections</p>
              <select
                className="sec-select"
                value={visibilite}
                onChange={(e) => setVisibilite(e.target.value)}
                aria-label="Visibilité par défaut des collections"
              >
                <option value="invites">Privé aux membres invités</option>
                <option value="tous">Visible par tous les membres</option>
                <option value="admins">Privé aux administrateurs</option>
              </select>
            </div>
          </article>

          {/* Vos données */}
          <article className="card sec-card">
            <header className="sec-card-head sec-card-head--seul">
              <div>
                <h2>Vos données restent les vôtres</h2>
                <p>Les données de l'espace ne servent jamais à entraîner des modèles IA partagés.</p>
              </div>
            </header>

            <dl className="sec-data">
              <div>
                <dt>Résidence des données</dt>
                <dd>Union européenne</dd>
              </div>
              <div>
                <dt>Conservation de l'audit</dt>
                <dd>365 jours</dd>
              </div>
            </dl>
          </article>

          {/* Activité de sécurité */}
          <article className="card sec-card sec-card--wide">
            <header className="sec-activity-head">
              <h2>Activité de sécurité récente</h2>
              <button
                className="link-bleu"
                onClick={() => setOnglet("journal")}
              >
                Voir le journal d'audit
              </button>
            </header>
            <hr className="sec-divider" />
            <div className="sec-activity-rows">
              {ACTIVITE_SECURITE.map((a) => (
                <div className="sec-activity-row" key={a.evenement}>
                  <CheckCircle2 size={16} className="sec-activity-check" />
                  <span className="sec-activity-event">{a.evenement}</span>
                  <span>{a.acteur}</span>
                  <span>{a.ressource}</span>
                  <span className="sec-activity-date">{a.date}</span>
                </div>
              ))}
            </div>
          </article>
        </div>
      )}

      {onglet === "membres" && (
        <div className="sec-panel">
          <article className="card sec-card">
            <header className="sec-panel-head">
              <div>
                <h2>Membres de l'espace</h2>
                <p>Gérez qui peut accéder aux connaissances de l'équipe.</p>
              </div>
              <button
                className="btn btn--primary"
                onClick={() => pushToast("L'invitation de membres sera bientôt disponible.", "info")}
              >
                <UserPlus size={15} /> Inviter un membre
              </button>
            </header>
            <hr className="sec-divider" />
            {membresDemo.map((m) => (
              <div className="sec-row sec-membre" key={m.email}>
                <span className="avatar">{initiales(m.nom)}</span>
                <div className="sec-row-texte">
                  <p className="sec-row-titre">{m.nom}</p>
                  <p className="sec-row-sub">{m.email}</p>
                </div>
                <span className="badge badge--gray">{m.role}</span>
                <span className={`badge badge--${m.statut === "Actif" ? "green" : "blue"}`}>
                  <span className="dot" /> {m.statut}
                </span>
              </div>
            ))}
          </article>
        </div>
      )}

      {onglet === "permissions" && (
        <div className="sec-panel">
          <article className="card sec-card">
            <header className="sec-card-head sec-card-head--seul">
              <div>
                <h2>Permissions par collection</h2>
                <p>Contrôlez la visibilité de chaque collection de connaissances.</p>
              </div>
            </header>
            <hr className="sec-divider" />
            {[
              ["Produit & ingénierie", "16 membres"],
              ["Équipe & culture", "Tous les membres"],
              ["Connaissances d'entreprise", "Tous les membres"],
            ].map(([nom, portee]) => (
              <div className="sec-row" key={nom}>
                <div className="sec-row-texte">
                  <p className="sec-row-titre">{nom}</p>
                  <p className="sec-row-sub">Portée : {portee}</p>
                </div>
                <button
                  className="sec-btn"
                  onClick={() => pushToast("L'édition des permissions sera bientôt disponible.", "info")}
                >
                  Modifier
                </button>
              </div>
            ))}
          </article>
        </div>
      )}

      {onglet === "journal" && (
        <div className="sec-panel">
          <article className="card sec-card">
            <header className="sec-panel-head">
              <div>
                <h2>Journal d'audit</h2>
                <p>Historique complet des événements de sécurité de l'espace.</p>
              </div>
            </header>
            <hr className="sec-divider" />
            <div className="sec-activity-rows">
              {journalDemo.map((a) => (
                <div className="sec-activity-row" key={a.evenement + a.date}>
                  <CheckCircle2 size={16} className="sec-activity-check" />
                  <span className="sec-activity-event">{a.evenement}</span>
                  <span>{a.acteur}</span>
                  <span>{a.ressource}</span>
                  <span className="sec-activity-date">{a.date}</span>
                </div>
              ))}
            </div>
          </article>
        </div>
      )}
    </div>
  );
}

function initiales(nom: string): string {
  return nom
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
