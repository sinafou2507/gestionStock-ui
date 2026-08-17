export interface Inventaire {
  id: number;
  reference: string;
  statut: 'en_cours' | 'valide' | 'annule';
  dateDebut: string;
  dateFin?: string;
  utilisateurNom?: string;
  notes?: string;
  nbLignes: number;
  nbEcarts: number;
  lignes?: LigneInventaire[];
}

export interface LigneInventaire {
  id: number;
  produitId: number;
  produitNom: string;
  quantiteTheorique: number;
  quantiteComptee: number | null;
  ecart: number;
  notes?: string;
}
