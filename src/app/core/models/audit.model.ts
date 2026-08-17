export interface AuditLog {
  id: number;
  action: string;
  entite: string;
  entiteId: number | null;
  utilisateurNom: string;
  details: Record<string, any> | null;
  dateAction: string;
}
