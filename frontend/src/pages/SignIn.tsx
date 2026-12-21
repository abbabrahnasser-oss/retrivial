import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Lock, Mail, ShieldCheck } from "lucide-react";
import BrandMark from "../components/BrandMark";
import "./signin.css";

const BOITES = [
  { titre: "Finance", compte: "2 140 documents" },
  { titre: "Informatique", compte: "5 380 documents" },
  { titre: "Juridique", compte: "1 760 documents" },
  { titre: "RH", compte: "3 200 documents" },
];

const REDIRECTION = { replace: true } as const;

/** Écran « Connexion » : panneau de marque à gauche, formulaire à droite. */
export default function SignIn() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErreur("Saisissez une adresse e-mail professionnelle valide.");
      return;
    }
    setErreur(null);
    setEnvoi(true);
    // Démonstration : l'authentification n'existe pas encore côté RAG.
    window.setTimeout(() => navigate("/", REDIRECTION), 550);
  }

  function handleSso() {
    setEnvoi(true);
    window.setTimeout(() => navigate("/", REDIRECTION), 550);
  }

  return (
    <div className="signin">
      {/* ------------------------------ Panneau de marque */}
      <section className="signin-left">
        <div className="si-brand">
          <BrandMark size={40} />
          <span className="si-brand-name">NEXORA</span>
        </div>

        <p className="si-tagline">Vos connaissances, connectées.</p>

        <h1 className="si-headline">
          Vos connaissances.
          <br />
          Un avantage clair.
        </h1>

        <p className="si-sub">
          Centralisez les documents de votre entreprise en réponses fiables.
          Conçu pour votre équipe.
        </p>

        {/* Aperçu produit « multi-sources » */}
        <div className="si-hero">
          <div className="si-hero-head">
            <span className="si-step">1/4</span>
            <span className="si-hero-title">Connaissances multi-sources</span>
          </div>

          <div className="si-grid">
            {BOITES.map((b) => (
              <div className="si-box" key={b.titre}>
                <p className="si-box-title">{b.titre}</p>
                <p className="si-box-count">{b.compte}</p>
              </div>
            ))}
          </div>

          <div className="si-connector" aria-hidden />

          <div className="si-pill">Connaissances unifiées · 12 480 documents</div>

          <div className="si-segments" aria-hidden>
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>

        <div className="si-trust">
          <Lock size={15} />
          <div>
            <p className="si-trust-title">Privé par conception</p>
            <p className="si-trust-sub">Respectueux des permissions. Chiffré. Toujours à vous.</p>
          </div>
        </div>

        <footer className="si-footer">
          <span>© 2026 NEXORA</span>
          <span>L'intelligence d'entreprise, sans le bruit.</span>
        </footer>
      </section>

      {/* ------------------------------ Formulaire */}
      <section className="signin-right">
        <div className="si-links">
          <span>Besoin d'un espace ?</span>
          <a href="#" onClick={(e) => e.preventDefault()}>
            Contacter les ventes
          </a>
        </div>

        <div className="si-form">
          <h2>Bienvenue sur NEXORA</h2>
          <p className="si-form-sub">
            Connectez-vous à votre espace. Reprenez là où vous vous êtes arrêté.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <label className="si-label" htmlFor="si-email">
              E-mail professionnel
            </label>
            <div className="si-input">
              <Mail size={17} />
              <input
                id="si-email"
                type="email"
                autoComplete="email"
                placeholder="vous@entreprise.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (erreur) setErreur(null);
                }}
              />
            </div>
            {erreur && <p className="si-error">{erreur}</p>}

            <button className="si-submit" type="submit" disabled={envoi}>
              {envoi ? (
                "Connexion en cours…"
              ) : (
                <>
                  Continuer avec votre e-mail professionnel
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          <p className="si-note">
            La politique de connexion de votre organisation s'applique automatiquement.
          </p>

          <div className="si-or">
            <span />
            <em>ou</em>
            <span />
          </div>

          <button className="si-sso" type="button" onClick={handleSso} disabled={envoi}>
            <ShieldCheck size={18} />
            Se connecter avec SSO
          </button>

          <p className="si-legal si-legal--icon">
            <Lock size={13} /> Vos données ne servent jamais à entraîner des modèles IA partagés.
          </p>
          <p className="si-legal">
            En continuant, vous acceptez nos{" "}
            <a href="#" onClick={(e) => e.preventDefault()}>
              Conditions d'utilisation
            </a>{" "}
            et notre{" "}
            <a href="#" onClick={(e) => e.preventDefault()}>
              Politique de confidentialité
            </a>
            .
          </p>
        </div>

        <footer className="si-right-footer">
          <a href="#" onClick={(e) => e.preventDefault()}>
            Centre d'aide
          </a>
          <span className="si-status">
            État du système <span className="si-status-dot" />
          </span>
        </footer>
      </section>
    </div>
  );
}
