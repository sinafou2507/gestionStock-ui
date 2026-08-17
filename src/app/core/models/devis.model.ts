export interface Devis {
  id: number;
  reference: string;
  clientId?: number;
  clientNom?: string;
  utilisateurNom?: string;
  dateDevis: string;
  dateValidite?: string;
  montantTotal: number;
  statut: 'brouillon' | 'envoye' | 'accepte' | 'refuse' | 'annule';
  notes?: string;
  factureGenereeId?: number;
  factureGenereeReference?: string;
  clientEmail?: string;
  lignes?: LigneDevis[];
}

export interface LigneDevis {
  id?: number;
  produitId: number;
  produitNom?: string;
  quantite: number;
  prixUnitaire: number;
  montantLigne: number;
}
