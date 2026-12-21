import { Bell, ChevronDown, Menu, Search } from "lucide-react";
import { workspace } from "../../lib/mock";

interface TopbarProps {
  titre: string;
  onToggleMenu: () => void;
}

/** En-tête global : fil d'Ariane, recherche, notifications, utilisateur. */
export default function Topbar({ titre, onToggleMenu }: TopbarProps) {
  return (
    <header className="topbar">
      <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
        <button
          className="icon-btn menu-toggle"
          aria-label="Ouvrir le menu"
          onClick={onToggleMenu}
        >
          <Menu size={19} />
        </button>
        <nav className="breadcrumb" aria-label="Fil d'Ariane">
          <span className="crumb-muted">Espace de travail</span>
          <span className="crumb-sep">/</span>
          <span className="crumb-current">{titre}</span>
        </nav>
      </div>

      <div className="topbar-right">
        <div className="topbar-search">
          <Search size={15} />
          <input
            className="field"
            type="search"
            placeholder="Rechercher dans les connaissances…"
            aria-label="Rechercher dans les connaissances"
          />
        </div>

        <button className="icon-btn" aria-label="Notifications">
          <Bell size={18} />
          <span className="notif-dot" />
        </button>

        <button className="user-chip" aria-label="Menu utilisateur">
          <span className="avatar">{workspace.utilisateur.initiales}</span>
          <span className="user-name">{workspace.utilisateur.nom}</span>
          <ChevronDown size={15} className="user-caret" />
        </button>
      </div>
    </header>
  );
}
