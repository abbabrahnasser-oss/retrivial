import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import Toaster from "../Toaster";

/** Titres français affichés dans le fil d'Ariane par route. */
const TITRES: Record<string, string> = {
  "/": "Vue d'ensemble",
  "/assistant": "Assistant IA",
  "/bibliotheque": "Bibliothèque de connaissances",
  "/connexions": "Connexions",
  "/securite": "Sécurité et accès",
};

/** Coquille commune : sidebar + topbar + contenu de la page courante. */
export default function AppShell() {
  const { pathname } = useLocation();
  const [menuOuvert, setMenuOuvert] = useState(false);

  return (
    <div className="app">
      <Sidebar ouvert={menuOuvert} onFermer={() => setMenuOuvert(false)} />
      <div className="app-main">
        <Topbar
          titre={TITRES[pathname] ?? ""}
          onToggleMenu={() => setMenuOuvert((v) => !v)}
        />
        <main className="app-content">
          <Outlet />
        </main>
      </div>
      <Toaster />
    </div>
  );
}
