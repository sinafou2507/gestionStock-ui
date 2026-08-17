import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Parametrage } from '../models';

@Injectable({ providedIn: 'root' })
export class ParametrageService {
  private readonly API_URL = 'http://localhost:8000/api';

  parametres = signal<Parametrage>({});

  constructor(private http: HttpClient) {}

  loadParametres(): Observable<Parametrage> {
    return this.http.get<Parametrage>(`${this.API_URL}/parametres`).pipe(
      tap(data => this.parametres.set(data))
    );
  }

  saveParametres(data: Parametrage): Observable<any> {
    return this.http.put(`${this.API_URL}/parametres`, data).pipe(
      tap(() => {
        const current = this.parametres();
        const merged = { ...current };
        for (const groupe of Object.keys(data)) {
          merged[groupe] = { ...merged[groupe], ...data[groupe] };
        }
        this.parametres.set(merged);
      })
    );
  }

  getValeur(cle: string): string | null {
    const params = this.parametres();
    for (const groupe of Object.keys(params)) {
      if (params[groupe][cle] !== undefined) {
        return params[groupe][cle];
      }
    }
    return null;
  }

  exportData(format: string = 'json'): Observable<any> {
    return this.http.get(`${this.API_URL}/parametres/export?format=${format}`);
  }
}
