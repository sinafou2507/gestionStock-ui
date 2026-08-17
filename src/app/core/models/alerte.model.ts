export interface AlerteProduit {
  id: number;
  nom: string;
  description?: string;
  prixUnitaire: number;
  quantiteStock: number;
  seuilAlerte: number;
  quantiteReappro: number;
  deficit: number;
  demandeExistante: boolean;
}

export interface StockForecast {
  id: number;
  nom: string;
  quantiteStock: number;
  consoMoyenneJour: number;
  joursAvantRupture: number | null;
  dateRuptureEstimee: string | null;
}
