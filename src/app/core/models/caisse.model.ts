export interface Lot {
  id: number;
  reference: string;
  dateLot: string;
  dateLotFormatted: string;
  quantiteInitiale: number;
  quantiteRestante: number;
}

export interface ScanResult {
  lot: Lot;
  produit: {
    id: number;
    nom: string;
    sku: string;
    prixUnitaire: number;
    quantiteStock: number;
  };
}

export interface LignePanier {
  lot: Lot;
  produitId: number;
  produitNom: string;
  prixUnitaire: number;
  quantite: number;
  get montant(): number;
}

export interface CaisseSession {
  id: number;
  utilisateurNom: string;
  dateOuverture: string;
  dateFermeture: string | null;
  montantInitial: number;
  montantFinal: number | null;
  totalVentes: number;
  nbVentes: number;
  statut: 'ouverte' | 'fermee';
}

export type ModePaiement = 'especes' | 'orange_money' | 'wave' | 'mtn';

export interface VenteRequest {
  sessionId: number | null;
  panier: { lotId: number; quantite: number; prixUnitaire: number }[];
  modePaiement: ModePaiement;
  montantRecu: number;
}

export interface VenteResponse {
  success: boolean;
  reference: string;
  montantTotal: number;
  montantRendu: number;
  factureId: number;
}
