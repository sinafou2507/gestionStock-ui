export interface Utilisateur {
  id: number;
  nom: string;
  email: string;
  role: 'gerant' | 'employe';
  actif: boolean;
  dateCreation: string;
}
