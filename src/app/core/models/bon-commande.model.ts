export interface BonCommande {
  id: number;
  reference: string;
  fournisseurId: number;
  fournisseurNom?: string;
  utilisateurNom?: string;
  dateBonCommande: string;
  dateReceptionPrevue?: string;
  montantTotal: number;
  statut: 'brouillon' | 'validee' | 'envoyee' | 'recue_partiel' | 'recue' | 'annulee';
  notes?: string;
  lignes?: LigneBonCommande[];
}

export interface LigneBonCommande {
  id?: number;
  produitId: number;
  produitNom?: string;
  quantiteCommandee: number;
  quantiteRecue: number;
  prixUnitaire: number;
  montantLigne: number;
}
