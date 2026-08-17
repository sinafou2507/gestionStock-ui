export interface Facture {
  id: number;
  reference: string;
  clientId?: number;
  clientNom?: string;
  utilisateurNom?: string;
  dateFacture: string;
  montantTotal: number;
  montantPaye?: number;
  resteAPayer?: number;
  nbReglements?: number;
  statut: 'brouillon' | 'validee' | 'partielle' | 'payee' | 'annulee';
  notes?: string;
  lignes?: LigneFacture[];
}

export interface LigneFacture {
  id?: number;
  produitId: number;
  produitNom?: string;
  quantite: number;
  prixUnitaire: number;
  montantLigne: number;
}

export interface Reglement {
  id: number;
  montant: number;
  dateReglement: string;
  modePaiement: string;
  reference?: string;
  notes?: string;
  utilisateurNom?: string;
}
