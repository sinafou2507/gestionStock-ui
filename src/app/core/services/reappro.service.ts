import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DemandeReappro } from '../models';

@Injectable({ providedIn: 'root' })
export class ReapproService {
  private readonly API_URL = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getDemandes(): Observable<DemandeReappro[]> {
    return this.http.get<DemandeReappro[]>(`${this.API_URL}/reapprovisionnements`);
  }

  getDemande(id: number): Observable<DemandeReappro> {
    return this.http.get<DemandeReappro>(`${this.API_URL}/reapprovisionnements/${id}`);
  }

  createDemande(demande: { produitId: number; quantiteDemandee: number; motif?: string }): Observable<DemandeReappro> {
    return this.http.post<DemandeReappro>(`${this.API_URL}/reapprovisionnements`, demande);
  }

  validerDemande(id: number, data: { quantiteApprouvee: number; notes?: string }): Observable<DemandeReappro> {
    return this.http.post<DemandeReappro>(`${this.API_URL}/reapprovisionnements/${id}/valider`, data);
  }

  recevoirDemande(id: number, data: { quantiteRecue: number; notes?: string }): Observable<DemandeReappro> {
    return this.http.post<DemandeReappro>(`${this.API_URL}/reapprovisionnements/${id}/recevoir`, data);
  }
}
