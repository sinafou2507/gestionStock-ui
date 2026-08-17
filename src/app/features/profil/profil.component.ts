import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ProfilService, ProfilData } from '../../core/services/profil.service';
import { TranslateService } from '../../core/services/translate.service';
import { ToastService } from '../../core/services/toast.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-profil',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatFormFieldModule,
    MatInputModule, MatButtonModule, MatIconModule
  ],
  templateUrl: './profil.component.html',
  styleUrl: './profil.component.scss'
})
export class ProfilComponent implements OnInit {
  private profilService = inject(ProfilService);
  private toastService = inject(ToastService);
  private authService = inject(AuthService);
  ts = inject(TranslateService);

  profil: ProfilData | null = null;
  nom = '';
  email = '';
  oldPassword = '';
  newPassword = '';
  confirmPassword = '';
  saving = false;
  savingPassword = false;
  showOldPwd = false;
  showNewPwd = false;
  showConfirmPwd = false;

  ngOnInit(): void {
    this.profilService.getProfil().subscribe({
      next: (data) => {
        this.profil = data;
        this.nom = data.nom;
        this.email = data.email;
      }
    });
  }

  getInitials(): string {
    if (!this.profil?.nom) return '?';
    return this.profil.nom
      .split(' ')
      .map(w => w[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  }

  getPasswordStrengthClass(): string {
    const len = this.newPassword.length;
    if (len < 6) return 'strength-weak';
    if (len < 10) return 'strength-medium';
    return 'strength-strong';
  }

  getPasswordStrengthLabel(): string {
    const len = this.newPassword.length;
    if (len < 6) return 'Faible';
    if (len < 10) return 'Moyen';
    return 'Fort';
  }

  saveInfo(): void {
    if (!this.nom.trim() || !this.email.trim()) {
      this.toastService.error('Nom et email sont requis');
      return;
    }
    this.saving = true;
    this.profilService.updateProfil({ nom: this.nom.trim(), email: this.email.trim() }).subscribe({
      next: (res: any) => {
        if (res.token) {
          localStorage.setItem('jwt_token', res.token);
        }
        this.authService.loadUserFromToken();
        this.profil = { ...this.profil!, nom: this.nom.trim(), email: this.email.trim() };
        this.toastService.success(res.message);
        this.saving = false;
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Erreur lors de la mise à jour');
        this.saving = false;
      }
    });
  }

  savePassword(): void {
    if (!this.oldPassword || !this.newPassword) {
      this.toastService.error('Remplissez tous les champs');
      return;
    }
    if (this.newPassword.length < 6) {
      this.toastService.error('Le mot de passe doit contenir au moins 6 caracteres');
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.toastService.error('Les mots de passe ne correspondent pas');
      return;
    }
    this.savingPassword = true;
    this.profilService.updateProfil({ oldPassword: this.oldPassword, newPassword: this.newPassword }).subscribe({
      next: (res) => {
        this.toastService.success(res.message);
        this.oldPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
        this.savingPassword = false;
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Erreur lors du changement de mot de passe');
        this.savingPassword = false;
      }
    });
  }
}
