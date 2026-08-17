import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { UtilisateurService } from '../../../core/services/utilisateur.service';
import { ToastService } from '../../../core/services/toast.service';
import { Utilisateur } from '../../../core/models';

@Component({
  selector: 'app-password-dialog',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatDialogModule, MatFormFieldModule,
    MatInputModule, MatButtonModule
  ],
  template: `
    <h2 mat-dialog-title>Changer le mot de passe</h2>
    <mat-dialog-content>
      <p>Utilisateur : <strong>{{ data.utilisateur.nom }}</strong></p>
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Nouveau mot de passe</mat-label>
        <input matInput type="password" [(ngModel)]="newPassword" name="newPassword">
        <mat-hint>Minimum 6 caractères</mat-hint>
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close(false)">Annuler</button>
      <button mat-flat-button color="primary" (click)="onSubmit()" [disabled]="loading">
        {{ loading ? 'En cours...' : 'Modifier' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`.full-width { width: 100%; min-width: 350px; }`]
})
export class PasswordDialogComponent {
  dialogRef = inject(MatDialogRef<PasswordDialogComponent>);
  data: { utilisateur: Utilisateur } = inject(MAT_DIALOG_DATA);
  private utilisateurService = inject(UtilisateurService);
  private toastService = inject(ToastService);

  newPassword = '';
  loading = false;

  onSubmit(): void {
    if (this.newPassword.length < 6) {
      this.toastService.error('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }
    this.loading = true;
    this.utilisateurService.changePassword(this.data.utilisateur.id, this.newPassword).subscribe({
      next: () => this.dialogRef.close(true),
      error: (err) => {
        this.loading = false;
        this.toastService.error(err.error?.message || 'Erreur');
      }
    });
  }
}
