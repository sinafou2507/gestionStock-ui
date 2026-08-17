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
  selector: 'app-validation-dialog',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatDialogModule, MatFormFieldModule,
    MatInputModule, MatButtonModule, MatIconModule
  ],
  templateUrl: './validation-dialog.component.html',
  styleUrl: './validation-dialog.component.scss'
})
export class ValidationDialogComponent {
  private dialogRef = inject(MatDialogRef<ValidationDialogComponent>);
  private reapproService = inject(ReapproService);
  private toastService = inject(ToastService);
  demande: DemandeReappro = inject(MAT_DIALOG_DATA);

  notes = '';
  loading = false;

  valider(): void {
    this.loading = true;
    this.reapproService.validerDemande(this.demande.id, {
      quantiteApprouvee: this.demande.quantiteDemandee,
      notes: this.notes || undefined
    }).subscribe({
      next: () => {
        this.toastService.success('Demande validée avec succès');
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.loading = false;
        this.toastService.error(err.error?.message || 'Erreur lors de la validation');
      }
    });
  }

  rejeter(): void {
    if (!this.notes.trim()) {
      this.toastService.error('Veuillez indiquer un motif de rejet');
      return;
    }

    this.loading = true;
    this.reapproService.validerDemande(this.demande.id, {
      quantiteApprouvee: 0,
      notes: this.notes
    }).subscribe({
      next: () => {
        this.toastService.success('Demande rejetée');
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.loading = false;
        this.toastService.error(err.error?.message || 'Erreur lors du rejet');
      }
    });
  }

  cancel(): void {
    this.dialogRef.close(false);
  }
}
