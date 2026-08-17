import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CaisseSession, ScanResult, VenteRequest, VenteResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class CaisseService {
  private readonly API = 'http://localhost:8000/api/caisse';

  constructor(private http: HttpClient) {}

  getSessionActive(): Observable<{ session: CaisseSession | null }> {
    return this.http.get<{ session: CaisseSession | null }>(`${this.API}/session-active`);
  }

  ouvrir(montantInitial: number): Observable<{ success: boolean; session: CaisseSession; message?: string }> {
    return this.http.post<any>(`${this.API}/ouvrir`, { montantInitial });
  }

  fermer(montantFinal: number): Observable<{ success: boolean; session: CaisseSession; ecart: number }> {
    return this.http.post<any>(`${this.API}/fermer`, { montantFinal });
  }

  scanLot(code: string): Observable<ScanResult> {
    return this.http.get<ScanResult>(`${this.API}/scan/${encodeURIComponent(code)}`);
  }

  validerVente(vente: VenteRequest): Observable<VenteResponse> {
    return this.http.post<VenteResponse>(`${this.API}/vente`, vente);
  }

  getSessions(): Observable<CaisseSession[]> {
    return this.http.get<CaisseSession[]>(`${this.API}/sessions`);
  }

  getLots(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API}/lots`);
  }

  getDernierSolde(): Observable<{ montant: number; date: string | null }> {
    return this.http.get<{ montant: number; date: string | null }>(`${this.API}/dernier-solde`);
  }
}
