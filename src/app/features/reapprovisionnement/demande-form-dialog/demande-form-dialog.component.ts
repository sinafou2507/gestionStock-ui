import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ProduitService } from '../../../core/services/produit.service';
import { ReapproService } from '../../../core/services/reappro.service';
import { ToastService } from '../../../core/services/toast.service';
import { Produit } from '../../../core/models';

export interface DemandeFormDialogData {
  produitId?: number;
  quantiteSuggestion?: number;
}

@Component({
  selector: 'app-demande-form-dialog',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatDialogModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatButtonModule, MatTooltipModule
  ],
  templateUrl: './demande-form-dialog.component.html',
  styleUrl: './demande-form-dialog.component.scss'
})
export class DemandeFormDialogComponent implements OnInit {
  private dialogRef = inject(MatDialogRef<DemandeFormDialogComponent>);
  private produitService = inject(ProduitService);
  private reapproService = inject(ReapproService);
  private toastService = inject(ToastService);
  data: DemandeFormDialogData | null = inject(MAT_DIALOG_DATA, { optional: true });

  produits: Produit[] = [];
  loading = false;

  form = {
    produitId: 0,
    quantiteDemandee: 1,
    motif: ''
  };

  ngOnInit(): void {
    this.produitService.getAllProduits().subscribe({
      next: (data) => this.produits = data,
      error: () => this.toastService.error('Erreur lors du chargement des produits'),
    });

    if (this.data?.produitId) {
      this.form.produitId = this.data.produitId;
    }
    if (this.data?.quantiteSuggestion) {
      this.form.quantiteDemandee = this.data.quantiteSuggestion;
    }
  }

  get isFormValid(): boolean {
    return this.form.produitId > 0 && this.form.quantiteDemandee >= 1;
  }

  onSubmit(): void {
    if (!this.isFormValid) {
      this.toastService.error('Veuillez remplir tous les champs requis');
      return;
    }

    this.loading = true;
    this.reapproService.createDemande({
      produitId: this.form.produitId,
      quantiteDemandee: this.form.quantiteDemandee,
      motif: this.form.motif || undefined
    }).subscribe({
      next: () => {
        this.toastService.success('Demande de réapprovisionnement créée avec succès');
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.loading = false;
        this.toastService.error(err.error?.message || 'Erreur lors de la création de la demande');
      }
    });
  }

  cancel(): void {
    this.dialogRef.close(false);
  }
}
