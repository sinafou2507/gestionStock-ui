import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { jwtDecode } from 'jwt-decode';
import { Utilisateur } from '../models';

interface JwtPayload {
  id: number;
  nom: string;
  email: string;
  role: string;
  exp: number;
}

interface LoginResponse {
  token: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly API_URL = 'http://localhost:8000/api';

  currentUser = signal<Utilisateur | null>(null);
  isLoggedIn = computed(() => !!this.currentUser());
  isGerant = computed(() => this.currentUser()?.role === 'gerant');
  isEmploye = computed(() => this.currentUser()?.role === 'employe');

  constructor(private http: HttpClient, private router: Router) {
    this.loadUserFromToken();
  }

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.API_URL}/login`, { email, password }).pipe(
      tap(response => {
        localStorage.setItem('jwt_token', response.token);
        this.loadUserFromToken();
      })
    );
  }

  logout(): void {
    localStorage.removeItem('jwt_token');
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem('jwt_token');
  }

  loadUserFromToken(): void {
    const token = this.getToken();
    if (!token) {
      this.currentUser.set(null);
      return;
    }
    try {
      const decoded = jwtDecode<JwtPayload>(token);
      if (decoded.exp * 1000 < Date.now()) {
        this.logout();
        return;
      }
      this.currentUser.set({
        id: decoded.id,
        nom: decoded.nom,
        email: decoded.email,
        role: decoded.role as 'gerant' | 'employe',
        actif: true,
        dateCreation: '',
      });
    } catch {
      this.logout();
    }
  }
}
