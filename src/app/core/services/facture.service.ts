import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Facture, Reglement } from '../models';

@Injectable({ providedIn: 'root' })
export class FactureService {
  private readonly API_URL = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getFactures(): Observable<Facture[]> {
    return this.http.get<Facture[]>(`${this.API_URL}/factures`);
  }

  getFacture(id: number): Observable<Facture> {
    return this.http.get<Facture>(`${this.API_URL}/factures/${id}`);
  }

  createFacture(data: Partial<Facture>): Observable<any> {
    return this.http.post(`${this.API_URL}/factures`, data);
  }

  updateFacture(id: number, data: Partial<Facture>): Observable<any> {
    return this.http.put(`${this.API_URL}/factures/${id}`, data);
  }

  validerFacture(id: number): Observable<any> {
    return this.http.post(`${this.API_URL}/factures/${id}/valider`, {});
  }

  payerFacture(id: number): Observable<any> {
    return this.http.post(`${this.API_URL}/factures/${id}/payer`, {});
  }

  annulerFacture(id: number): Observable<any> {
    return this.http.post(`${this.API_URL}/factures/${id}/annuler`, {});
  }

  getReglements(factureId: number): Observable<Reglement[]> {
    return this.http.get<Reglement[]>(`${this.API_URL}/factures/${factureId}/reglements`);
  }

  ajouterReglement(factureId: number, data: { montant: number; modePaiement: string; reference?: string; notes?: string }): Observable<any> {
    return this.http.post(`${this.API_URL}/factures/${factureId}/reglements`, data);
  }

  supprimerReglement(reglementId: number): Observable<any> {
    return this.http.delete(`${this.API_URL}/reglements/${reglementId}`);
  }
}
