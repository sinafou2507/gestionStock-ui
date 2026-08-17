import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BonCommande } from '../models';

@Injectable({ providedIn: 'root' })
export class BonCommandeService {
  private readonly API_URL = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getBonsCommande(): Observable<BonCommande[]> {
    return this.http.get<BonCommande[]>(`${this.API_URL}/bons-commande`);
  }

  getBonCommande(id: number): Observable<BonCommande> {
    return this.http.get<BonCommande>(`${this.API_URL}/bons-commande/${id}`);
  }

  createBonCommande(data: any): Observable<any> {
    return this.http.post(`${this.API_URL}/bons-commande`, data);
  }

  updateBonCommande(id: number, data: any): Observable<any> {
    return this.http.put(`${this.API_URL}/bons-commande/${id}`, data);
  }

  validerBonCommande(id: number): Observable<any> {
    return this.http.post(`${this.API_URL}/bons-commande/${id}/valider`, {});
  }

  envoyerBonCommande(id: number): Observable<any> {
    return this.http.post(`${this.API_URL}/bons-commande/${id}/envoyer`, {});
  }

  receptionner(id: number, receptions: { ligneId: number; quantite: number }[]): Observable<any> {
    return this.http.post(`${this.API_URL}/bons-commande/${id}/receptionner`, { receptions });
  }

  annulerBonCommande(id: number): Observable<any> {
    return this.http.post(`${this.API_URL}/bons-commande/${id}/annuler`, {});
  }
}
