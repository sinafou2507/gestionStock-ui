import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Utilisateur } from '../models';

interface ApiResponse {
  success: boolean;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class UtilisateurService {
  private readonly API_URL = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getUtilisateurs(): Observable<Utilisateur[]> {
    return this.http.get<Utilisateur[]>(`${this.API_URL}/utilisateurs`);
  }

  createUtilisateur(data: { nom: string; email: string; password: string; role: string }): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.API_URL}/utilisateurs`, data);
  }

  toggleStatus(id: number): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.API_URL}/utilisateurs/${id}/toggle-status`, {});
  }

  deleteUtilisateur(id: number): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.API_URL}/utilisateurs/${id}`);
  }

  changePassword(id: number, newPassword: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.API_URL}/utilisateurs/${id}/change-password`, { newPassword });
  }
}
