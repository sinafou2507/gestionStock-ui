import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AlerteProduit, StockForecast } from '../models';

@Injectable({ providedIn: 'root' })
export class AlerteService {
  private readonly API_URL = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getAlertes(): Observable<AlerteProduit[]> {
    return this.http.get<AlerteProduit[]>(`${this.API_URL}/alertes`);
  }

  getForecasts(): Observable<StockForecast[]> {
    return this.http.get<StockForecast[]>(`${this.API_URL}/alertes/forecasts`);
  }
}
