import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { CategorieService } from '../../../core/services/categorie.service';
import { ToastService } from '../../../core/services/toast.service';
import { Categorie } from '../../../core/models';

export interface CategorieFormDialogData {
  categorie?: Categorie;
}

@Component({
  selector: 'app-categorie-form-dialog',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatDialogModule,
    MatFormFieldModule, MatInputModule, MatButtonModule, MatTooltipModule,
    MatIconModule, MatSelectModule
  ],
  templateUrl: './categorie-form-dialog.component.html',
  styleUrl: './categorie-form-dialog.component.scss'
})
export class CategorieFormDialogComponent implements OnInit {
  private categorieService = inject(CategorieService);
  private toastService = inject(ToastService);
  dialogRef = inject(MatDialogRef<CategorieFormDialogComponent>);
  data: CategorieFormDialogData = inject(MAT_DIALOG_DATA);

  isEdit = false;
  saving = false;

  form = {
    nom: '',
    description: '',
    couleur: '#667eea',
    icone: 'category',
  };

  iconOptions: { value: string; label: string }[] = [
    { value: 'category', label: 'Catégorie' },
    { value: 'inventory', label: 'Inventaire' },
    { value: 'fastfood', label: 'Alimentaire' },
    { value: 'local_drink', label: 'Boissons' },
    { value: 'devices', label: 'Électronique' },
    { value: 'build', label: 'Outillage' },
    { value: 'checkroom', label: 'Vêtements' },
    { value: 'medication', label: 'Pharmacie' },
    { value: 'cleaning_services', label: 'Nettoyage' },
    { value: 'spa', label: 'Beauté / Soins' },
    { value: 'sports_esports', label: 'Sports / Loisirs' },
    { value: 'auto_awesome', label: 'Divers' },
    { value: 'star', label: 'Favoris' },
    { value: 'favorite', label: 'Coup de cœur' },
    { value: 'eco', label: 'Écologique' },
    { value: 'science', label: 'Chimie / Labo' },
    { value: 'construction', label: 'Construction' },
    { value: 'local_shipping', label: 'Livraison' },
    { value: 'agriculture', label: 'Agriculture' },
    { value: 'home', label: 'Maison' },
  ];

  ngOnInit(): void {
    if (this.data.categorie) {
      this.isEdit = true;
      const c = this.data.categorie;
      this.form = {
        nom: c.nom,
        description: c.description || '',
        couleur: c.couleur || '#667eea',
        icone: c.icone || 'category',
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
      this.categorieService.updateCategorie(this.data.categorie!.id, payload).subscribe({
        next: () => {
          this.toastService.success('Catégorie mise à jour');
          this.dialogRef.close(true);
        },
        error: () => {
          this.toastService.error('Erreur lors de la mise à jour');
          this.saving = false;
        },
      });
    } else {
      this.categorieService.createCategorie(payload).subscribe({
        next: () => {
          this.toastService.success('Catégorie créée');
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
