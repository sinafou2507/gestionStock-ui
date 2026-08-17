import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Devis } from '../models';

@Injectable({ providedIn: 'root' })
export class DevisService {
  private readonly API_URL = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getDevisList(): Observable<Devis[]> {
    return this.http.get<Devis[]>(`${this.API_URL}/devis`);
  }

  getDevis(id: number): Observable<Devis> {
    return this.http.get<Devis>(`${this.API_URL}/devis/${id}`);
  }

  createDevis(data: any): Observable<any> {
    return this.http.post(`${this.API_URL}/devis`, data);
  }

  updateDevis(id: number, data: any): Observable<any> {
    return this.http.put(`${this.API_URL}/devis/${id}`, data);
  }

  envoyerDevis(id: number): Observable<any> {
    return this.http.post(`${this.API_URL}/devis/${id}/envoyer`, {});
  }

  accepterDevis(id: number): Observable<any> {
    return this.http.post(`${this.API_URL}/devis/${id}/accepter`, {});
  }

  refuserDevis(id: number): Observable<any> {
    return this.http.post(`${this.API_URL}/devis/${id}/refuser`, {});
  }

  annulerDevis(id: number): Observable<any> {
    return this.http.post(`${this.API_URL}/devis/${id}/annuler`, {});
  }

  convertirEnFacture(id: number): Observable<any> {
    return this.http.post(`${this.API_URL}/devis/${id}/convertir`, {});
  }
}
