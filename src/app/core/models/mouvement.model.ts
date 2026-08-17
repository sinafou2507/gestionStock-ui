export interface Mouvement {
  id: number;
  produitId: number;
  produitNom: string;
  utilisateurNom: string;
  typeMouvement: 'entree' | 'sortie';
  quantite: number;
  motif?: string;
  dateMouvement: string;
  valeur: number;
  prixUnitaire: number;
}
