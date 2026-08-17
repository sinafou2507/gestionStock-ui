export interface DashboardData {
  totalProduits: number;
  produitsRupture: number;
  valeurStock: number;
  caDuJour: number;
  caDuMois: number;
  ventesNettesJour: number;
  demandesEnAttente: number;
  margeBrute: number;
  tauxRotation: number;
  valeurMoyenneCommande: number;
  derniersMouvements: DernierMouvement[];
  caEvolution7j: CaEvolution[];
  stockDistribution: StockDistribution[];
  statsParCategorie: StatCategorie[];
  mouvementsParType: MouvementsParType;
  stockValueEvolution: StockValuePoint[];
  comparison?: DashboardComparison;
}

export interface DernierMouvement {
  id: number;
  produit_nom: string;
  utilisateur_nom: string;
  type_mouvement: string;
  quantite: number;
  motif?: string;
  date_mouvement: string;
  valeur: number;
}

export interface CaEvolution {
  date: string;
  ca: number;
}

export interface StockDistribution {
  nom: string;
  quantiteStock: number;
}

export interface StatCategorie {
  categorie: string;
  nbProduits: number;
  valeur: number;
}

export interface MouvementsParType {
  entree: { nb: number; quantite: number };
  sortie: { nb: number; quantite: number };
}

export interface StockValuePoint {
  date: string;
  valeur: number;
}

export interface DashboardComparison {
  prevCa: number;
  prevVentes: number;
  prevMargeBrute: number;
  deltaCa: number;
  deltaCaPct: number;
  deltaVentes: number;
  deltaVentesPct: number;
}
