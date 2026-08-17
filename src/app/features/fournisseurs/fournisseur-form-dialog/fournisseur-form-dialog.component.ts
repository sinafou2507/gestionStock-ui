import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { FournisseurService } from '../../../core/services/fournisseur.service';
import { ToastService } from '../../../core/services/toast.service';
import { Fournisseur } from '../../../core/models';

export interface FournisseurFormDialogData {
  fournisseur?: Fournisseur;
}

@Component({
  selector: 'app-fournisseur-form-dialog',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatDialogModule,
    MatFormFieldModule, MatInputModule, MatButtonModule, MatTooltipModule,
    MatIconModule, MatSlideToggleModule
  ],
  templateUrl: './fournisseur-form-dialog.component.html',
  styleUrl: './fournisseur-form-dialog.component.scss'
})
export class FournisseurFormDialogComponent implements OnInit {
  private fournisseurService = inject(FournisseurService);
  private toastService = inject(ToastService);
  dialogRef = inject(MatDialogRef<FournisseurFormDialogComponent>);
  data: FournisseurFormDialogData = inject(MAT_DIALOG_DATA);

  isEdit = false;
  saving = false;

  form = {
    nom: '',
    email: '',
    telephone: '',
    adresse: '',
    ville: '',
    pays: '',
    siteWeb: '',
    notes: '',
    actif: true,
  };

  ngOnInit(): void {
    if (this.data.fournisseur) {
      this.isEdit = true;
      const f = this.data.fournisseur;
      this.form = {
        nom: f.nom,
        email: f.email || '',
        telephone: f.telephone || '',
        adresse: f.adresse || '',
        ville: f.ville || '',
        pays: f.pays || '',
        siteWeb: f.siteWeb || '',
        notes: f.notes || '',
        actif: f.actif,
      };
    }
  }

  get isFormValid(): boolean {
    return !!this.form.nom.trim();
  }

  onSave(): void {
    if (!this.isFormValid) return;
    this.saving = true;

    const payload = { ...this.form };

    if (this.isEdit) {
      this.fournisseurService.updateFournisseur(this.data.fournisseur!.id, payload).subscribe({
        next: () => {
          this.toastService.success('Fournisseur mis à jour');
          this.dialogRef.close(true);
        },
        error: () => {
          this.toastService.error('Erreur lors de la mise à jour');
          this.saving = false;
        },
      });
    } else {
      this.fournisseurService.createFournisseur(payload).subscribe({
        next: () => {
          this.toastService.success('Fournisseur créé');
          this.dialogRef.close(true);
        },
        error: () => {
          this.toastService.error('Erreur lors de la création');
          this.saving = false;
        },
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}
