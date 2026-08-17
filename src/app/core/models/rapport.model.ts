export interface RapportData {
  caMensuel: number;
  ventesBrutes: number;
  retoursClients: number;
  caNet: number;
  topProduits: TopProduit[];
  performanceEmployes: PerformanceEmploye[];
  caEvolutionLabels: string[];
  caEvolutionData: number[];
}

export interface TopProduit {
  nom: string;
  totalVendu: number;
}

export interface PerformanceEmploye {
  nom: string;
  nbVentes: number;
  caEmploye: number;
}
