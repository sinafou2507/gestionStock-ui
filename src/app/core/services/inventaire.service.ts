import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Inventaire, LigneInventaire } from '../models';

@Injectable({ providedIn: 'root' })
export class InventaireService {
  private readonly API_URL = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getInventaires(): Observable<Inventaire[]> {
    return this.http.get<Inventaire[]>(`${this.API_URL}/inventaires`);
  }

  getInventaire(id: number): Observable<Inventaire> {
    return this.http.get<Inventaire>(`${this.API_URL}/inventaires/${id}`);
  }

  createInventaire(data: { notes?: string }): Observable<Inventaire> {
    return this.http.post<Inventaire>(`${this.API_URL}/inventaires`, data);
  }

  updateLignes(id: number, lignes: Partial<LigneInventaire>[]): Observable<any> {
    return this.http.put(`${this.API_URL}/inventaires/${id}/lignes`, { lignes });
  }

  validerInventaire(id: number): Observable<any> {
    return this.http.post(`${this.API_URL}/inventaires/${id}/valider`, {});
  }

  annulerInventaire(id: number): Observable<any> {
    return this.http.post(`${this.API_URL}/inventaires/${id}/annuler`, {});
  }
}
