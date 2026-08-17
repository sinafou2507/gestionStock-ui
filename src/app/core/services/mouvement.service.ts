import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Mouvement } from '../models';

export interface MouvementFilters {
  type?: 'entree' | 'sortie' | '';
  produitId?: number;
  dateDebut?: string;
  dateFin?: string;
}

@Injectable({ providedIn: 'root' })
export class MouvementService {
  private readonly API_URL = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getMouvements(filters: MouvementFilters = {}): Observable<Mouvement[]> {
    let params = new HttpParams();
    if (filters.type) {
      params = params.set('type', filters.type);
    }
    if (filters.produitId) {
      params = params.set('produitId', filters.produitId.toString());
    }
    if (filters.dateDebut) {
      params = params.set('dateDebut', filters.dateDebut);
    }
    if (filters.dateFin) {
      params = params.set('dateFin', filters.dateFin);
    }
    return this.http.get<Mouvement[]>(`${this.API_URL}/mouvements`, { params });
  }

  createMouvement(mouvement: { produitId: number; typeMouvement: 'entree' | 'sortie'; quantite: number; motif?: string }): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(`${this.API_URL}/mouvements`, mouvement);
  }

  createBatch(mouvements: { produitId: number; typeMouvement: string; quantite: number; motif?: string }[]): Observable<{ success: boolean; message: string; count: number }> {
    return this.http.post<{ success: boolean; message: string; count: number }>(`${this.API_URL}/mouvements/batch`, { mouvements });
  }
}
