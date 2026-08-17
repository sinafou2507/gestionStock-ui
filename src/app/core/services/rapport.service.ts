import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RapportData } from '../models';

@Injectable({ providedIn: 'root' })
export class RapportService {
  private readonly API_URL = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getRapports(): Observable<RapportData> {
    return this.http.get<RapportData>(`${this.API_URL}/rapports`);
  }
}
