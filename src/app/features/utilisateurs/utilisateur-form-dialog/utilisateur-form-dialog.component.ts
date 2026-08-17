import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { UtilisateurService } from '../../../core/services/utilisateur.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-utilisateur-form-dialog',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatDialogModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatButtonModule, MatIconModule
  ],
  template: `
    <h2 mat-dialog-title>Nouvel Utilisateur</h2>
    <mat-dialog-content>
      <form class="form-grid">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Nom complet</mat-label>
          <input matInput [(ngModel)]="form.nom" name="nom" required>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Email</mat-label>
          <input matInput type="email" [(ngModel)]="form.email" name="email" required>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Mot de passe</mat-label>
          <input matInput [type]="showPassword ? 'text' : 'password'" [(ngModel)]="form.password" name="password" required>
          <button mat-icon-button matSuffix type="button" (click)="showPassword = !showPassword">
            <mat-icon>{{ showPassword ? 'visibility_off' : 'visibility' }}</mat-icon>
          </button>
          <mat-hint>Minimum 6 caractères</mat-hint>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Rôle</mat-label>
          <mat-select [(ngModel)]="form.role" name="role" required>
            <mat-option value="employe">Employé</mat-option>
            <mat-option value="gerant">Gérant</mat-option>
          </mat-select>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close(false)">Annuler</button>
      <button mat-flat-button color="primary" (click)="onSubmit()" [disabled]="loading">
        {{ loading ? 'Création...' : 'Créer' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .form-grid { display: flex; flex-direction: column; min-width: 400px; }
    .full-width { width: 100%; }
  `]
})
export class UtilisateurFormDialogComponent {
  dialogRef = inject(MatDialogRef<UtilisateurFormDialogComponent>);
  private utilisateurService = inject(UtilisateurService);
  private toastService = inject(ToastService);

  loading = false;
  showPassword = false;
  form = { nom: '', email: '', password: '', role: 'employe' };

  onSubmit(): void {
    if (!this.form.nom || !this.form.email || !this.form.password) {
      this.toastService.error('Tous les champs sont requis');
      return;
    }
    this.loading = true;
    this.utilisateurService.createUtilisateur(this.form).subscribe({
      next: (res) => {
        this.toastService.success(res.message);
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.loading = false;
        this.toastService.error(err.error?.message || 'Erreur');
      }
    });
  }
}
