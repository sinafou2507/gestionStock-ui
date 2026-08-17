export interface Fournisseur {
  id: number;
  nom: string;
  email?: string;
  telephone?: string;
  adresse?: string;
  ville?: string;
  pays?: string;
  siteWeb?: string;
  notes?: string;
  actif: boolean;
  dateCreation?: string;
  nbProduits: number;
}

export interface ProduitFournisseur {
  id: number;
  produitId: number;
  produitNom: string;
  prixAchat: number;
  delaiLivraison?: number;
  referenceExterne?: string;
  estPrincipal: boolean;
}
