import { NavLink, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  LayoutDashboard,
  MessageSquare,
  Pin,
  Plug,
  Settings,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { collectionsDemo, workspace } from "../../lib/mock";

interface SidebarProps {
  ouvert: boolean;
  onFermer: () => void;
}

const NAV = [
  { to: "/", label: "Vue d'ensemble", icon: LayoutDashboard, fin: true },
  { to: "/assistant", label: "Assistant IA", icon: MessageSquare },
  { to: "/bibliotheque", label: "Bibliothèque de connaissances", icon: BookOpen },
  { to: "/connexions", label: "Connexions", icon: Plug },
  { to: "/securite", label: "Sécurité et accès", icon: ShieldCheck },
];

/** Barre latérale : navigation, collections, espace, éléments épinglés. */
export default function Sidebar({ ouvert, onFermer }: SidebarProps) {
  const navigate = useNavigate();

  return (
    <aside className={`sidebar${ouvert ? " open" : ""}`} onClick={onFermer}>
      <div className="brand" onClick={(e) => e.stopPropagation()}>
        <span className="brand-mark" aria-hidden>
          <Sparkles size={14} strokeWidth={2.4} />
        </span>
        <span className="brand-name">NEXORA</span>
      </div>

      <p className="brand-tagline">Connectez vos connaissances</p>

      <nav className="side-nav" aria-label="Navigation principale">
        {NAV.map(({ to, label, icon: Icon, fin }) => (
          <NavLink
            key={to}
            to={to}
            end={fin}
            className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}
            title={label}
            onClick={onFermer}
          >
            <Icon size={17} strokeWidth={2} />
            <span className="nav-label">{label}</span>
          </NavLink>
        ))}
      </nav>

      <p className="side-section">Collections</p>
      <div className="side-collections">
        {collectionsDemo.map((c) => (
          <a
            key={c.id}
            className="collection-item"
            href="#"
            title={c.nom}
            onClick={(e) => {
              e.preventDefault();
              navigate("/bibliotheque");
            }}
          >
            <span className="swatch" style={{ background: c.swatch }} />
            <span className="coll-name">{c.nom}</span>
          </a>
        ))}
      </div>

      <div className="side-card">
        <p className="side-card-title">{workspace.nom}</p>
        <p className="side-card-line">
          <span className="side-card-plan">{workspace.forfait}</span>
          <span>3 400 / 5 000</span>
        </p>
        <a className="side-card-link" href="#" onClick={(e) => e.preventDefault()}>
          Gérer l'espace <ArrowUpRight size={13} />
        </a>
      </div>

      <div className="side-card side-card--pinned">
        <p className="side-card-title">
          <Pin size={13} /> Éléments épinglés
        </p>
        <p className="pinned-item">
          <Sparkles size={13} /> Priorités produit T4
        </p>
        <p className="pinned-item">
          <Sparkles size={13} /> Limites de débit API
        </p>
        <a className="side-card-link" href="#" onClick={(e) => e.preventDefault()}>
          Tout afficher <ChevronRight size={13} />
        </a>
      </div>

      <div className="side-spacer" />

      <div className="side-footer">
        <Settings size={17} className="sf-icon" />
        <div className="sf-text">
          <p className="sf-name">{workspace.utilisateur.role}</p>
          <p className="sf-role">{workspace.utilisateur.nom}</p>
        </div>
        <ArrowUpRight size={15} className="sf-arrow" />
      </div>
    </aside>
  );
}
