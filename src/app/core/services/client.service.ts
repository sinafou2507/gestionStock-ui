import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Client } from '../models';

@Injectable({ providedIn: 'root' })
export class ClientService {
  private readonly API_URL = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getClients(): Observable<Client[]> {
    return this.http.get<Client[]>(`${this.API_URL}/clients`);
  }

  getClient(id: number): Observable<Client> {
    return this.http.get<Client>(`${this.API_URL}/clients/${id}`);
  }

  createClient(data: Partial<Client>): Observable<any> {
    return this.http.post(`${this.API_URL}/clients`, data);
  }

  updateClient(id: number, data: Partial<Client>): Observable<any> {
    return this.http.put(`${this.API_URL}/clients/${id}`, data);
  }

  deleteClient(id: number): Observable<any> {
    return this.http.delete(`${this.API_URL}/clients/${id}`);
  }
}
