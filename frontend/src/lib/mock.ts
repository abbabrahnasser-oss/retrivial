/**
 * Données de démonstration issues des maquettes (contenus statiques).
 * Les zones réellement branchées au moteur RAG sont dans lib/api.ts.
 * Les libellés, statuts et actions restent en français.
 */

export const workspace = {
  nom: "Espace Acme",
  forfait: "Forfait Entreprise",
  utilisateur: {
    nom: "Nasser Yahaya",
    role: "Administrateur d'espace",
    initiales: "NY",
  },
};

/* ---------------------------------------------------------------- */
/* Vue d'ensemble                                                    */
/* ---------------------------------------------------------------- */

export interface StatCard {
  cle: "documents" | "reponses" | "sources" | "couverture";
  libelle: string;
  valeur: string;
  note: string;
  noteTone: "green" | "gray" | "blue";
  icone: "file" | "message" | "plug" | "target";
}

export const statsDemo: StatCard[] = [
  {
    cle: "documents",
    libelle: "Documents indexés",
    valeur: "126",
    note: "+12 ce mois-ci",
    noteTone: "green",
    icone: "file",
  },
  {
    cle: "reponses",
    libelle: "Réponses ce mois-ci",
    valeur: "1 842",
    note: "+8 % ce mois-ci",
    noteTone: "green",
    icone: "message",
  },
  {
    cle: "sources",
    libelle: "Sources connectées",
    valeur: "4",
    note: "Google Drive, Notion, SharePoint, Slack",
    noteTone: "gray",
    icone: "plug",
  },
  {
    cle: "couverture",
    libelle: "Couverture des réponses",
    valeur: "98,4 %",
    note: "12 points au-dessus de la cible",
    noteTone: "green",
    icone: "target",
  },
];

export interface RecentDoc {
  nom: string;
  type: "pdf" | "notion";
  meta: string;
  collection: string;
  modifie: string;
}

export const recentsDemo: RecentDoc[] = [
  { nom: "Stratégie produit T4.pdf", type: "pdf", meta: "2,4 Mo · 24 pages", collection: "Produit & ingénierie", modifie: "il y a 12 min" },
  { nom: "Guide de l'employé.pdf", type: "pdf", meta: "4,1 Mo · 56 pages", collection: "Équipe & culture", modifie: "il y a 1 h" },
  { nom: "Référence API v2.8", type: "notion", meta: "38 pages", collection: "Produit & ingénierie", modifie: "il y a 2 h" },
  { nom: "Charte de marque.pdf", type: "pdf", meta: "8,6 Mo · 42 pages", collection: "Connaissances d'entreprise", modifie: "Hier" },
];

export interface ActivityItem {
  titre: string;
  detail: string;
  heure: string;
  pastille: "blue" | "green" | "gray";
}

export const activiteDemo: ActivityItem[] = [
  { titre: "12 documents indexés", detail: "Produit & ingénierie", heure: "il y a 12 minutes", pastille: "blue" },
  { titre: "Synchronisation SharePoint terminée", detail: "32 fichiers vérifiés · aucune modification", heure: "il y a 48 minutes", pastille: "green" },
  { titre: "Nouvelle collection partagée", detail: "Équipe & culture · 8 membres", heure: "il y a 2 heures", pastille: "blue" },
];

/* ---------------------------------------------------------------- */
/* Collections                                                       */
/* ---------------------------------------------------------------- */

export interface Collection {
  id: string;
  nom: string;
  swatch: string;
  teinte: "blue" | "green" | "amber";
  documents: number;
  membres: string;
  source: string;
  statut: string;
  miseAJour: string;
}

export const collectionsDemo: Collection[] = [
  {
    id: "produit",
    nom: "Produit & ingénierie",
    swatch: "#4269E8",
    teinte: "blue",
    documents: 64,
    membres: "16 membres",
    source: "Téléversement",
    statut: "Indexé",
    miseAJour: "il y a 12 min",
  },
  {
    id: "equipe",
    nom: "Équipe & culture",
    swatch: "#3EA27F",
    teinte: "green",
    documents: 28,
    membres: "Tous les membres",
    source: "SharePoint",
    statut: "Indexé",
    miseAJour: "il y a 1 h",
  },
  {
    id: "entreprise",
    nom: "Connaissances d'entreprise",
    swatch: "#E8963A",
    teinte: "amber",
    documents: 36,
    membres: "Tous les membres",
    source: "Google Drive",
    statut: "Indexé",
    miseAJour: "Hier",
  },
];

/* ---------------------------------------------------------------- */
/* Bibliothèque                                                      */
/* ---------------------------------------------------------------- */

export type DocStatus = "indexe" | "indexation" | "verification";

export interface DocRow {
  nom: string;
  type: "pdf" | "notion";
  meta: string;
  collection: string;
  source: string;
  statut: DocStatus;
  miseAJour: string;
  majOrdre: number; // pour le tri
}

export const statutLabels: Record<DocStatus, string> = {
  indexe: "Indexé",
  indexation: "Indexation en cours",
  verification: "À vérifier",
};

export const documentsDemo: DocRow[] = [
  { nom: "Stratégie produit T4.pdf", type: "pdf", meta: "2,4 Mo · 24 pages", collection: "Produit & ingénierie", source: "Téléversement", statut: "indexe", miseAJour: "il y a 12 min", majOrdre: 12 },
  { nom: "Guide de l'employé.pdf", type: "pdf", meta: "4,1 Mo · 56 pages", collection: "Équipe & culture", source: "SharePoint", statut: "indexe", miseAJour: "il y a 1 h", majOrdre: 60 },
  { nom: "Référence API v2.8", type: "notion", meta: "38 pages", collection: "Produit & ingénierie", source: "Notion", statut: "indexe", miseAJour: "il y a 2 h", majOrdre: 120 },
  { nom: "Charte de marque.pdf", type: "pdf", meta: "8,6 Mo · 42 pages", collection: "Connaissances d'entreprise", source: "Google Drive", statut: "indexe", miseAJour: "Hier", majOrdre: 1440 },
  { nom: "Recherche client — nov.pdf", type: "pdf", meta: "3,2 Mo · 18 pages", collection: "Produit & ingénierie", source: "Téléversement", statut: "indexation", miseAJour: "À l'instant", majOrdre: 0 },
  { nom: "Exigences de sécurité.pdf", type: "pdf", meta: "1,8 Mo · 16 pages", collection: "Produit & ingénierie", source: "SharePoint", statut: "indexe", miseAJour: "8 nov. 2026", majOrdre: 17280 },
  { nom: "Feuille de route d'intégration", type: "notion", meta: "12 pages", collection: "Produit & ingénierie", source: "Notion", statut: "indexe", miseAJour: "10 nov. 2026", majOrdre: 14400 },
  { nom: "Guide avantages 2027.pdf", type: "pdf", meta: "6,2 Mo · 32 pages", collection: "Équipe & culture", source: "Téléversement", statut: "verification", miseAJour: "9 nov. 2026", majOrdre: 15840 },
];

/* ---------------------------------------------------------------- */
/* Assistant IA                                                      */
/* ---------------------------------------------------------------- */

export interface ConvItem {
  titre: string;
  meta: string;
}

export const conversationsDemo: { aujourdhui: ConvItem[]; hier: ConvItem[] } = {
  aujourdhui: [
    { titre: "Priorités produit T4", meta: "3 sources · Produit" },
    { titre: "Limites de débit API", meta: "2 sources · Produit" },
    { titre: "Parcours d'intégration client", meta: "4 sources · Produit" },
  ],
  hier: [
    { titre: "Politique de travail à distant", meta: "3 sources · Équipe" },
    { titre: "Charte de marque", meta: "2 sources · Entreprise" },
    { titre: "Checklist SOC 2", meta: "5 sources · Sécurité" },
  ],
};

export interface Priority {
  n: string;
  titre: string;
  texte: string;
  citations: string;
}

export interface DemoSource {
  n: number;
  titre: string;
  meta: string;
}

export const sourcePreviewDemo = {
  titre: "Stratégie produit",
  pages: "8 / 24 pages",
  section: "2.1 Réponses fiables à grande échelle",
  citation:
    "« Notre étoile polaire est une réponse sur laquelle les gens peuvent agir. Fin du T4, nous visons 95 % de pertinence des réponses et 98 % de couverture des citations. »",
  pied: "Stratégie produit · Interne",
};

/** Bloc de réponse initial de la conversation (fidèle à la maquette). */
export const demoConversation = {
  titre: "Priorités produit T4",
  etiquette: "Produit & ingénierie",
  question:
    "Quelles sont nos priorités produit pour le T4, et comment mesurerons-nous la réussite ?",
  accroche: "Le T4 vise à rendre les connaissances d'entreprise plus faciles d'accès, plus fiables et plus sûres à partager.",
  intro: "La stratégie produit définit trois priorités :",
  priorites: [
    {
      n: "01",
      titre: "Rendre les réponses plus fiables",
      texte:
        "Améliorer la qualité de la récupération et la précision des citations. Objectif : 95 % de pertinence des réponses et 98 % de couverture des citations.",
      citations: "[1]",
    },
    {
      n: "02",
      titre: "Réduire le temps avant la première valeur",
      texte:
        "Simplifier la connexion des sources et l'intégration. Objectif : une première réponse vérifiée en moins de 10 minutes après la création de l'espace.",
      citations: "[2]",
    },
    {
      n: "03",
      titre: "Renforcer les contrôles d'entreprise",
      texte:
        "Livrer l'accès au niveau des collections et une piste d'audit complète. Objectif : 100 % des événements d'accès aux documents enregistrés.",
      citations: "[1, 3]",
    },
  ] satisfies Priority[],
  sources: [
    { n: 1, titre: "Stratégie produit T4.pdf", meta: "Page 8 · Mis à jour aujourd'hui" },
    { n: 2, titre: "Feuille de route d'intégration", meta: "Section 3 · Mis à jour le 10 nov." },
    { n: 3, titre: "Exigences de sécurité.pdf", meta: "Page 12 · Mis à jour le 8 nov." },
  ] satisfies DemoSource[],
};

/* ---------------------------------------------------------------- */
/* Connexions                                                        */
/* ---------------------------------------------------------------- */

export interface SourceCard {
  id: string;
  nom: string;
  icone: "drive" | "sharepoint" | "notion" | "slack";
  teinte: "blue" | "green" | "amber" | "purple";
  sousTitre: string;
  compte: string;
  derniere: string;
  cadence: string;
}

export const sourcesDemo: SourceCard[] = [
  {
    id: "gdrive",
    nom: "Google Drive",
    icone: "drive",
    teinte: "blue",
    sousTitre: "Documents et dossiers partagés",
    compte: "42 documents · 3 collections",
    derniere: "Dernière synchronisation il y a 12 minutes",
    cadence: "Synchronisation toutes les 30 minutes",
  },
  {
    id: "sharepoint",
    nom: "SharePoint",
    icone: "sharepoint",
    teinte: "blue",
    sousTitre: "Sites et bibliothèques partagés",
    compte: "68 documents · 2 collections",
    derniere: "Dernière synchronisation il y a 48 minutes",
    cadence: "Synchronisation toutes les 30 minutes",
  },
  {
    id: "notion",
    nom: "Notion",
    icone: "notion",
    teinte: "amber",
    sousTitre: "Pages et bases de données",
    compte: "12 espaces · 4 collections",
    derniere: "Dernière synchronisation il y a 1 heure",
    cadence: "Synchronisation toutes les 30 minutes",
  },
  {
    id: "slack",
    nom: "Slack",
    icone: "slack",
    teinte: "green",
    sousTitre: "Canaux et conversations",
    compte: "9 canaux · 5 collections",
    derniere: "Dernière synchronisation il y a 2 heures",
    cadence: "Synchronisation toutes les 30 minutes",
  },
];

export interface SyncRow {
  nom: string;
  details: string;
  statut: "termine" | "encours";
  date: string;
}

export const syncDemo: SyncRow[] = [
  { nom: "SharePoint", details: "32 vérifiés · aucune modification", statut: "termine", date: "Aujourd'hui, 8 h 54" },
  { nom: "Google Drive", details: "2 mis à jour · 34 inchangés", statut: "termine", date: "Aujourd'hui, 8 h 42" },
];

/* ---------------------------------------------------------------- */
/* Sécurité et accès                                                 */
/* ---------------------------------------------------------------- */

export interface SecurityActivity {
  evenement: string;
  acteur: string;
  ressource: string;
  date: string;
}

export const journalDemo: SecurityActivity[] = [
  { evenement: "Connexion réussie", acteur: "nasser.yahaya@acme.com", ressource: "Espace Acme", date: "Aujourd'hui, 08:15" },
  { evenement: "Document téléversé", acteur: "sarah.chen@acme.com", ressource: "Stratégie produit T4.pdf", date: "Hier, 17:03" },
  { evenement: "Collection partagée", acteur: "nasser.yahaya@acme.com", ressource: "Équipe & culture", date: "10 nov. 2026" },
  { evenement: "Rôle modifié", acteur: "admin@acme.com", ressource: "marc.dupont@acme.com → Membre", date: "8 nov. 2026" },
];

export const membresDemo = [
  { nom: "Nasser Yahaya", email: "nasser.yahaya@acme.com", role: "Administrateur d'espace", statut: "Actif" },
  { nom: "Sarah Chen", email: "sarah.chen@acme.com", role: "Membre", statut: "Actif" },
  { nom: "Marc Dupont", email: "marc.dupont@acme.com", role: "Membre", statut: "Invitation envoyée" },
];
