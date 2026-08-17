import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ProfilData {
  id: number;
  nom: string;
  email: string;
  role: string;
  dateCreation: string;
}

@Injectable({ providedIn: 'root' })
export class ProfilService {
  private readonly API_URL = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getProfil(): Observable<ProfilData> {
    return this.http.get<ProfilData>(`${this.API_URL}/profil`);
  }

  updateProfil(data: { nom?: string; email?: string; oldPassword?: string; newPassword?: string }): Observable<{ success: boolean; message: string }> {
    return this.http.put<{ success: boolean; message: string }>(`${this.API_URL}/profil`, data);
  }
}
