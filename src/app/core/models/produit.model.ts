export interface Produit {
  id: number;
  nom: string;
  description?: string;
  prixUnitaire: number;
  quantiteStock: number;
  seuilAlerte: number;
  quantiteReappro: number;
  sku?: string;
  codeBarres?: string;
  categorieId?: number;
  categorieNom?: string;
  categorieCouleur?: string;
  dateCreation?: string;
  enRupture: boolean;
}

export interface ProduitMinimal {
  id: number;
  nom: string;
  quantiteStock: number;
}

export interface HistoriquePrix {
  id: number;
  ancienPrix: number;
  nouveauPrix: number;
  utilisateurNom?: string;
  dateChangement: string;
  motif?: string;
}
