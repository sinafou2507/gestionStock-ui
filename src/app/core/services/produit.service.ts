import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Produit, ProduitMinimal, HistoriquePrix } from '../models';

@Injectable({ providedIn: 'root' })
export class ProduitService {
  private readonly API_URL = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getProduits(): Observable<Produit[]> {
    return this.http.get<Produit[]>(`${this.API_URL}/produits`);
  }

  getAllProduits(): Observable<Produit[]> {
    return this.http.get<Produit[]>(`${this.API_URL}/produits/all`);
  }

  getProduit(id: number): Observable<Produit> {
    return this.http.get<Produit>(`${this.API_URL}/produits/${id}`);
  }

  createProduit(produit: Partial<Produit>): Observable<any> {
    return this.http.post(`${this.API_URL}/produits`, produit);
  }

  updateProduit(id: number, produit: Partial<Produit>): Observable<any> {
    return this.http.put(`${this.API_URL}/produits/${id}`, produit);
  }

  getProduitsMinimal(): Observable<ProduitMinimal[]> {
    return this.http.get<ProduitMinimal[]>(`${this.API_URL}/produits/minimal`);
  }

  getHistoriquePrix(produitId: number): Observable<HistoriquePrix[]> {
    return this.http.get<HistoriquePrix[]>(`${this.API_URL}/produits/${produitId}/historique-prix`);
  }

  searchBySku(sku: string): Observable<Produit> {
    return this.http.get<Produit>(`${this.API_URL}/produits/search-sku/${sku}`);
  }

  searchByBarcode(code: string): Observable<Produit> {
    return this.http.get<Produit>(`${this.API_URL}/produits/search-barcode/${code}`);
  }
}
