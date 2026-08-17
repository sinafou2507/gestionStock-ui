import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DashboardData } from '../models';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly API_URL = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getDashboard(from?: string, to?: string, compare?: boolean): Observable<DashboardData> {
    let params = new HttpParams();
    if (from) params = params.set('from', from);
    if (to) params = params.set('to', to);
    if (compare) params = params.set('compare', 'true');

    return this.http.get<DashboardData>(`${this.API_URL}/dashboard`, { params });
  }
}
