import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Fournisseur, ProduitFournisseur } from '../models';

@Injectable({ providedIn: 'root' })
export class FournisseurService {
  private readonly API_URL = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getFournisseurs(): Observable<Fournisseur[]> {
    return this.http.get<Fournisseur[]>(`${this.API_URL}/fournisseurs`);
  }

  getFournisseur(id: number): Observable<Fournisseur> {
    return this.http.get<Fournisseur>(`${this.API_URL}/fournisseurs/${id}`);
  }

  createFournisseur(data: Partial<Fournisseur>): Observable<any> {
    return this.http.post(`${this.API_URL}/fournisseurs`, data);
  }

  updateFournisseur(id: number, data: Partial<Fournisseur>): Observable<any> {
    return this.http.put(`${this.API_URL}/fournisseurs/${id}`, data);
  }

  deleteFournisseur(id: number): Observable<any> {
    return this.http.delete(`${this.API_URL}/fournisseurs/${id}`);
  }

  addProduit(fournisseurId: number, data: Partial<ProduitFournisseur>): Observable<any> {
    return this.http.post(`${this.API_URL}/fournisseurs/${fournisseurId}/produits`, data);
  }
}
