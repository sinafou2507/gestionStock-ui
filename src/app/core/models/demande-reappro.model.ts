export interface DemandeReappro {
  id: number;
  produitId: number;
  produitNom: string;
  quantiteStock: number;
  seuilAlerte: number;
  demandeurNom: string;
  quantiteDemandee: number;
  quantiteReapprovisionnee: number;
  statut: string;
  motif?: string;
  dateDemande: string;
  dateValidation?: string;
  dateReception?: string;
  validateurNom?: string;
  notes?: string;
  produitDescription?: string;
  prixUnitaire?: number;
}
