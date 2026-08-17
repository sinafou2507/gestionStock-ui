import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ProduitService } from '../../../core/services/produit.service';
import { MouvementService } from '../../../core/services/mouvement.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { ProduitMinimal } from '../../../core/models';

@Component({
  selector: 'app-mouvement-form-dialog',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatDialogModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatTooltipModule
  ],
  templateUrl: './mouvement-form-dialog.component.html',
  styleUrl: './mouvement-form-dialog.component.scss'
})
export class MouvementFormDialogComponent implements OnInit {
  private dialogRef = inject(MatDialogRef<MouvementFormDialogComponent>);
  private produitService = inject(ProduitService);
  private mouvementService = inject(MouvementService);
  private toastService = inject(ToastService);
  authService = inject(AuthService);

  produits: ProduitMinimal[] = [];
  loading = false;

  form = {
    produitId: 0,
    typeMouvement: 'sortie' as 'entree' | 'sortie',
    quantite: 1,
    motif: ''
  };

  ngOnInit(): void {
    this.produitService.getAllProduits().subscribe({
      next: (data: ProduitMinimal[]) => this.produits = data,
    });
  }

  get selectedProduit(): ProduitMinimal | undefined {
    return this.produits.find(p => p.id === this.form.produitId);
  }

  get stockApres(): number | null {
    const produit = this.selectedProduit;
    if (!produit || !this.form.quantite) return null;
    if (this.form.typeMouvement === 'sortie') {
      return produit.quantiteStock - this.form.quantite;
    }
    return produit.quantiteStock + this.form.quantite;
  }

  get stockApresClass(): string {
    const after = this.stockApres;
    if (after === null) return '';
    if (after < 0) return 'stock-negative';
    const produit = this.selectedProduit;
    if (produit && after <= (produit as any).seuilAlerte) return 'stock-warning';
    return 'stock-ok';
  }

  get isFormValid(): boolean {
    return this.form.produitId > 0 && this.form.quantite > 0;
  }

  onSubmit(): void {
    if (!this.isFormValid) {
      this.toastService.error('Veuillez remplir tous les champs requis');
      return;
    }

    this.loading = true;
    this.mouvementService.createMouvement(this.form).subscribe({
      next: (res) => {
        this.toastService.success(res.message);
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.loading = false;
        this.toastService.error(err.error?.message || 'Erreur lors de la création');
      }
    });
  }

  cancel(): void {
    this.dialogRef.close(false);
  }
}
