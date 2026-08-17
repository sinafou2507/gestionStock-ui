import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ReapproService } from '../../../core/services/reappro.service';
import { ToastService } from '../../../core/services/toast.service';
import { DemandeReappro } from '../../../core/models';

@Component({
  selector: 'app-reception-dialog',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatDialogModule, MatFormFieldModule,
    MatInputModule, MatButtonModule, MatIconModule
  ],
  templateUrl: './reception-dialog.component.html',
  styleUrl: './reception-dialog.component.scss'
})
export class ReceptionDialogComponent {
  private dialogRef = inject(MatDialogRef<ReceptionDialogComponent>);
  private reapproService = inject(ReapproService);
  private toastService = inject(ToastService);
  demande: DemandeReappro = inject(MAT_DIALOG_DATA);

  quantiteRecue: number = 0;
  notes = '';
  loading = false;

  constructor() {
    this.quantiteRecue = this.demande.quantiteDemandee;
  }

  onSubmit(): void {
    if (!this.quantiteRecue || this.quantiteRecue < 1) {
      this.toastService.error('La quantité reçue doit être supérieure à 0');
      return;
    }

    this.loading = true;
    this.reapproService.recevoirDemande(this.demande.id, {
      quantiteRecue: this.quantiteRecue,
      notes: this.notes || undefined
    }).subscribe({
      next: () => {
        this.toastService.success('Réception enregistrée avec succès');
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.loading = false;
        this.toastService.error(err.error?.message || 'Erreur lors de la réception');
      }
    });
  }

  cancel(): void {
    this.dialogRef.close(false);
  }
}
