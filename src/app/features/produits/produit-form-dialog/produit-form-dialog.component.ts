import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { ProduitService } from '../../../core/services/produit.service';
import { ToastService } from '../../../core/services/toast.service';
import { Produit, Categorie } from '../../../core/models';

export interface ProduitFormDialogData {
  produit?: Produit;
  categories?: Categorie[];
}

@Component({
  selector: 'app-produit-form-dialog',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatDialogModule,
    MatFormFieldModule, MatInputModule, MatButtonModule, MatTooltipModule, MatSelectModule
  ],
  templateUrl: './produit-form-dialog.component.html',
  styleUrl: './produit-form-dialog.component.scss'
})
export class ProduitFormDialogComponent implements OnInit {
  private produitService = inject(ProduitService);
  private toastService = inject(ToastService);
  dialogRef = inject(MatDialogRef<ProduitFormDialogComponent>);
  data: ProduitFormDialogData = inject(MAT_DIALOG_DATA);

  isEdit = false;
  saving = false;
  categories: Categorie[] = [];

  form = {
    nom: '',
    description: '',
    prixUnitaire: 0,
    quantiteStock: 0,
    seuilAlerte: 0,
    quantiteReappro: 0,
    categorieId: undefined as number | undefined,
    codeBarres: '',
  };

  ngOnInit(): void {
    this.categories = this.data.categories || [];

    if (this.data.produit) {
      this.isEdit = true;
      const p = this.data.produit;
      this.form = {
        nom: p.nom,
        description: p.description || '',
        prixUnitaire: p.prixUnitaire,
        quantiteStock: p.quantiteStock,
        seuilAlerte: p.seuilAlerte,
        quantiteReappro: p.quantiteReappro,
        categorieId: p.categorieId || undefined,
        codeBarres: p.codeBarres || '',
      };
    }
  }

  get isFormValid(): boolean {
    return !!this.form.nom.trim() && this.form.prixUnitaire > 0;
  }

  onSave(): void {
    if (!this.isFormValid) {
      this.toastService.warning('Veuillez remplir les champs obligatoires');
      return;
    }

    this.saving = true;

    if (this.isEdit) {
      const payload: any = {
        nom: this.form.nom,
        description: this.form.description,
        prixUnitaire: this.form.prixUnitaire,
        seuilAlerte: this.form.seuilAlerte,
        quantiteReappro: this.form.quantiteReappro,
        categorieId: this.form.categorieId,
        codeBarres: this.form.codeBarres,
      };
      this.produitService.updateProduit(this.data.produit!.id, payload).subscribe({
        next: () => {
          this.toastService.success('Produit mis à jour avec succès');
          this.dialogRef.close(true);
        },
        error: () => {
          this.toastService.error('Erreur lors de la mise à jour du produit');
          this.saving = false;
        },
      });
    } else {
      this.produitService.createProduit(this.form).subscribe({
        next: () => {
          this.toastService.success('Produit créé avec succès');
          this.dialogRef.close(true);
        },
        error: () => {
          this.toastService.error('Erreur lors de la création du produit');
          this.saving = false;
        },
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}
