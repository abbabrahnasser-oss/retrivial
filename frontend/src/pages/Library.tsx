import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  Filter,
  FolderOpen,
  MoreHorizontal,
  Search,
  Upload,
} from "lucide-react";
import { messageErreur, ragApi } from "../lib/api";
import { collectionsDemo, documentsDemo, statutLabels, type DocRow, type DocStatus } from "../lib/mock";
import { pushToast } from "../lib/toast";
import "./library.css";

type Onglet = "tous" | "pdf" | "notion" | "connectes";
type Statut = "tous" | DocStatus;

const PAR_PAGE = 8;

const CONNECTES = ["SharePoint", "Notion", "Google Drive"];

/** Écran « Bibliothèque de connaissances » : collections, filtres, table, uploads. */
export default function Library() {
  const [onglet, setOnglet] = useState<Onglet>("tous");
  const [recherche, setRecherche] = useState("");
  const [collFiltre, setCollFiltre] = useState("toutes");
  const [srcFiltre, setSrcFiltre] = useState("toutes");
  const [statutFiltre, setStatutFiltre] = useState<Statut>("tous");
  const [tri, setTri] = useState<"date" | "nom">("date");
  const [page, setPage] = useState(1);
  const [nbDocuments, setNbDocuments] = useState<number | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // Compteur réel du corpus (repli = valeur de la maquette).
  useEffect(() => {
    ragApi
      .stats()
      .then((s) => setNbDocuments(s.documents))
      .catch(() => undefined);
  }, []);

  const lignes = useMemo(() => {
    let liste = [...documentsDemo];
    if (onglet === "pdf") liste = liste.filter((d) => d.type === "pdf");
    if (onglet === "notion") liste = liste.filter((d) => d.type === "notion");
    if (onglet === "connectes") liste = liste.filter((d) => CONNECTES.includes(d.source));
    if (recherche.trim()) {
      const q = recherche.trim().toLowerCase();
      liste = liste.filter(
        (d) => d.nom.toLowerCase().includes(q) || d.collection.toLowerCase().includes(q),
      );
    }
    if (collFiltre !== "toutes") liste = liste.filter((d) => d.collection === collFiltre);
    if (srcFiltre !== "toutes") liste = liste.filter((d) => d.source === srcFiltre);
    if (statutFiltre !== "tous") liste = liste.filter((d) => d.statut === statutFiltre);
    liste.sort((a, b) =>
      tri === "date" ? a.majOrdre - b.majOrdre : a.nom.localeCompare(b.nom, "fr"),
    );
    return liste;
  }, [onglet, recherche, collFiltre, srcFiltre, statutFiltre, tri]);

  const nbPages = Math.max(1, Math.ceil(lignes.length / PAR_PAGE));
  const pageSure = Math.min(page, nbPages);
  const visibles = lignes.slice((pageSure - 1) * PAR_PAGE, pageSure * PAR_PAGE);
  const debut = lignes.length === 0 ? 0 : (pageSure - 1) * PAR_PAGE + 1;
  const fin = Math.min(pageSure * PAR_PAGE, lignes.length);

  function changerOnglet(o: Onglet) {
    setOnglet(o);
    setPage(1);
  }

  async function televerser(fichier: File) {
    setEnvoi(true);
    try {
      const res = await ragApi.upload(fichier);
      pushToast(
        `« ${res.filename} » enregistré — indexation lancée (${res.index.state === "running" ? "en cours" : "démarrée"}).`,
        "success",
        6000,
      );
      const s = await ragApi.stats().catch(() => null);
      if (s) setNbDocuments(s.documents);
    } catch (err) {
      pushToast(messageErreur(err), "error", 6000);
    } finally {
      setEnvoi(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="page page--library">
      <header className="page-head">
        <h1>Bibliothèque de connaissances</h1>
        <div className="lib-actions">
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.docx"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void televerser(f);
            }}
          />
          <button className="btn btn--primary" disabled={envoi} onClick={() => fileRef.current?.click()}>
            <Upload size={15} />
            {envoi ? "Téléversement…" : "Téléverser des documents"}
          </button>
          <button
            className="btn"
            onClick={() => pushToast("La création de collections sera bientôt disponible.", "info")}
          >
            <FolderOpen size={15} />
            Nouvelle collection
          </button>
        </div>
      </header>

      {/* Collections */}
      <section className="coll-grid" aria-label="Collections">
        {collectionsDemo.map((c) => (
          <article className="coll-card" key={c.id}>
            <div className="coll-head">
              <span className={`coll-tile coll-tile--${c.teinte}`}>
                <FolderOpen size={18} />
              </span>
              <div>
                <p className="coll-nom">{c.nom}</p>
                <p className="coll-count">{c.documents} documents</p>
              </div>
            </div>
            <div className="coll-foot">
              <span>{c.membres}</span>
              <ChevronRight size={15} />
            </div>
          </article>
        ))}
      </section>

      {/* Onglets */}
      <nav className="lib-tabs" aria-label="Filtres de type">
        {(
          [
            ["tous", `Tous (${nbDocuments ?? 128})`],
            ["pdf", "PDF (74)"],
            ["notion", "Notion (31)"],
            ["connectes", "Connectés (23)"],
          ] as [Onglet, string][]
        ).map(([cle, label]) => (
          <button
            key={cle}
            className={`lib-tab${onglet === cle ? " active" : ""}`}
            onClick={() => changerOnglet(cle)}
          >
            {label}
          </button>
        ))}
      </nav>

      {/* Filtres */}
      <div className="lib-filters">
        <div className="lib-search">
          <Search size={15} />
          <input
            className="field"
            placeholder="Rechercher un document…"
            value={recherche}
            onChange={(e) => {
              setRecherche(e.target.value);
              setPage(1);
            }}
            aria-label="Rechercher un document"
          />
        </div>

        <select
          className="field select lib-select"
          value={collFiltre}
          onChange={(e) => {
            setCollFiltre(e.target.value);
            setPage(1);
          }}
          aria-label="Filtrer par collection"
        >
          <option value="toutes">Collection</option>
          {collectionsDemo.map((c) => (
            <option key={c.id} value={c.nom}>
              {c.nom}
            </option>
          ))}
        </select>

        <select
          className="field select lib-select lib-select--src"
          value={srcFiltre}
          onChange={(e) => {
            setSrcFiltre(e.target.value);
            setPage(1);
          }}
          aria-label="Filtrer par source"
        >
          <option value="toutes">Source</option>
          <option value="Téléversement">Téléversement</option>
          <option value="SharePoint">SharePoint</option>
          <option value="Notion">Notion</option>
          <option value="Google Drive">Google Drive</option>
        </select>

        <select
          className="field select lib-select lib-select--statut"
          value={statutFiltre}
          onChange={(e) => {
            setStatutFiltre(e.target.value as Statut);
            setPage(1);
          }}
          aria-label="Filtrer par statut"
        >
          <option value="tous">Statut</option>
          <option value="indexe">Indexé</option>
          <option value="indexation">Indexation en cours</option>
          <option value="verification">À vérifier</option>
        </select>

        <button
          className="btn lib-filters-btn"
          onClick={() => {
            setRecherche("");
            setCollFiltre("toutes");
            setSrcFiltre("toutes");
            setStatutFiltre("tous");
            setOnglet("tous");
            setPage(1);
          }}
        >
          <Filter size={14} />
          Filtres
        </button>

        <div className="lib-sort">
          <ArrowUpDown size={14} />
          <select
            value={tri}
            onChange={(e) => setTri(e.target.value as "date" | "nom")}
            aria-label="Trier les documents"
          >
            <option value="date">Trier : mise à jour</option>
            <option value="nom">Trier : nom</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="lib-table card">
        <div className="lib-row lib-row--head">
          <span />
          <span>Document</span>
          <span>Collection</span>
          <span>Source</span>
          <span>Statut</span>
          <span>Mis à jour</span>
          <span />
        </div>

        {visibles.map((d) => (
          <DocLine key={d.nom} doc={d} />
        ))}

        {visibles.length === 0 && (
          <div className="lib-vide">
            <FileText size={20} />
            <p>Aucun document ne correspond à votre recherche.</p>
            <span>Modifiez les filtres ou importez de nouveaux documents.</span>
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="lib-pagination">
        <span className="lib-count">
          Affichage de {debut}-{fin} sur {lignes.length === documentsDemo.length ? nbDocuments ?? 128 : lignes.length} documents
        </span>
        <div className="lib-pages">
          <button
            className="lib-page"
            disabled={pageSure <= 1}
            onClick={() => setPage(pageSure - 1)}
            aria-label="Page précédente"
          >
            <ChevronLeft size={15} />
          </button>
          <button className="lib-page lib-page--active" aria-current="page">
            {pageSure}
          </button>
          <button
            className="lib-page"
            disabled={pageSure >= nbPages}
            onClick={() => setPage(pageSure + 1)}
            aria-label="Page suivante"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

/** Ligne de table : case, document (tuile + nom + méta), collection, source, statut, date, actions. */
function DocLine({ doc }: { doc: DocRow }) {
  return (
    <div className="lib-row">
      <span>
        <input type="checkbox" className="lib-check" aria-label={`Sélectionner ${doc.nom}`} />
      </span>
      <span className="lib-doc">
        <span className={`lib-tile lib-tile--${doc.type}`}>
          {doc.type === "pdf" ? <FileText size={15} /> : <b>N</b>}
        </span>
        <span className="lib-doc-text">
          <span className="lib-doc-nom">{doc.nom}</span>
          <span className="lib-doc-meta">{doc.meta}</span>
        </span>
      </span>
      <span className="lib-coll">{doc.collection}</span>
      <span className="lib-src">{doc.source}</span>
      <span>
        <span className={`badge badge--${badgeTone(doc.statut)}`}>
          <span className="dot" />
          {statutLabels[doc.statut]}
        </span>
      </span>
      <span className="lib-date">{doc.miseAJour}</span>
      <span>
        <button className="icon-btn lib-more" aria-label="Actions">
          <MoreHorizontal size={16} />
        </button>
      </span>
    </div>
  );
}

function badgeTone(statut: DocStatus): "green" | "blue" | "amber" {
  if (statut === "indexe") return "green";
  if (statut === "indexation") return "blue";
  return "amber";
}
