import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  email = '';
  password = '';
  loading = false;
  hidePassword = true;
  emailFocused = false;
  passwordFocused = false;
  errorMessage = '';
  currentYear = new Date().getFullYear();

  // Welcome overlay
  showWelcome = false;
  welcomeName = '';
  welcomeRole = '';
  welcomeDate = '';
  welcomeTime = '';

  fillDemo(email: string, password: string): void {
    this.email = email;
    this.password = password;
    this.errorMessage = '';
  }

  onSubmit(): void {
    this.errorMessage = '';

    if (!this.email || !this.password) {
      this.errorMessage = 'Veuillez remplir tous les champs';
      return;
    }

    this.loading = true;
    this.authService.login(this.email, this.password).subscribe({
      next: () => {
        const user = this.authService.currentUser();
        this.welcomeName = user?.nom || 'Utilisateur';
        this.welcomeRole = user?.role === 'gerant' ? 'Gérant' : 'Employé';

        const now = new Date();
        this.welcomeDate = now.toLocaleDateString('fr-FR', {
          weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
        });
        this.welcomeTime = now.toLocaleTimeString('fr-FR', {
          hour: '2-digit', minute: '2-digit'
        });

        this.showWelcome = true;

        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 3000);
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Email ou mot de passe incorrect';
      }
    });
  }

  get greeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bonjour';
    if (hour < 18) return 'Bon après-midi';
    return 'Bonsoir';
  }
}
