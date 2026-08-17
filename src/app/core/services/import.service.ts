import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ImportService {
  private readonly API_URL = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  importProduits(csvContent: string): Observable<any> {
    return this.http.post(`${this.API_URL}/import/produits`, { csv: csvContent });
  }

  importMouvements(csvContent: string): Observable<any> {
    return this.http.post(`${this.API_URL}/import/mouvements`, { csv: csvContent });
  }

  getTemplate(type: string): Observable<string> {
    return this.http.get(`${this.API_URL}/import/template/${type}`, { responseType: 'text' });
  }
}
