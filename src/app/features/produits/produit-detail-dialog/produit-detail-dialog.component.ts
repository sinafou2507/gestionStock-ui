import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FcfaPipe } from '../../../shared/pipes/fcfa.pipe';
import { Produit } from '../../../core/models';

export interface ProduitDetailDialogData {
  produit: Produit;
}

@Component({
  selector: 'app-produit-detail-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule, FcfaPipe],
  templateUrl: './produit-detail-dialog.component.html',
  styleUrl: './produit-detail-dialog.component.scss'
})
export class ProduitDetailDialogComponent {
  dialogRef = inject(MatDialogRef<ProduitDetailDialogComponent>);
  data: ProduitDetailDialogData = inject(MAT_DIALOG_DATA);

  get produit(): Produit {
    return this.data.produit;
  }

  get stockPercentage(): number {
    if (this.produit.seuilAlerte === 0) return 100;
    const ratio = (this.produit.quantiteStock / (this.produit.seuilAlerte * 3)) * 100;
    return Math.min(ratio, 100);
  }

  get stockStatus(): { label: string; cssClass: string; color: string } {
    if (this.produit.quantiteStock === 0 || this.produit.enRupture) {
      return { label: 'Rupture de stock', cssClass: 'status-danger', color: '#e53e3e' };
    }
    if (this.produit.quantiteStock <= this.produit.seuilAlerte) {
      return { label: 'Stock bas - Reapprovisionnement recommande', cssClass: 'status-warning', color: '#d69e2e' };
    }
    return { label: 'Niveau de stock correct', cssClass: 'status-success', color: '#38a169' };
  }

  get barColor(): string {
    return this.stockStatus.color;
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
