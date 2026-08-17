import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Categorie } from '../models';

@Injectable({ providedIn: 'root' })
export class CategorieService {
  private readonly API_URL = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getCategories(): Observable<Categorie[]> {
    return this.http.get<Categorie[]>(`${this.API_URL}/categories`);
  }

  getCategorie(id: number): Observable<Categorie> {
    return this.http.get<Categorie>(`${this.API_URL}/categories/${id}`);
  }

  createCategorie(categorie: Partial<Categorie>): Observable<any> {
    return this.http.post(`${this.API_URL}/categories`, categorie);
  }

  updateCategorie(id: number, categorie: Partial<Categorie>): Observable<any> {
    return this.http.put(`${this.API_URL}/categories/${id}`, categorie);
  }

  deleteCategorie(id: number): Observable<any> {
    return this.http.delete(`${this.API_URL}/categories/${id}`);
  }
}
