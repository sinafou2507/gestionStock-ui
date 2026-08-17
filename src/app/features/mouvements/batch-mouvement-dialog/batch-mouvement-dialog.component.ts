import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MouvementService } from '../../../core/services/mouvement.service';
import { ProduitService } from '../../../core/services/produit.service';
import { ToastService } from '../../../core/services/toast.service';
import { ProduitMinimal } from '../../../core/models';

interface BatchLine {
  produitId: number | null;
  typeMouvement: 'entree' | 'sortie';
  quantite: number;
  motif: string;
}

@Component({
  selector: 'app-batch-mouvement-dialog',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatDialogModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatDividerModule
  ],
  templateUrl: './batch-mouvement-dialog.component.html',
  styleUrl: './batch-mouvement-dialog.component.scss'
})
export class BatchMouvementDialogComponent implements OnInit {
  private dialogRef = inject(MatDialogRef<BatchMouvementDialogComponent>);
  private mouvementService = inject(MouvementService);
  private produitService = inject(ProduitService);
  private toastService = inject(ToastService);

  produits: ProduitMinimal[] = [];
  lines: BatchLine[] = [];
  submitting = false;

  ngOnInit(): void {
    this.produitService.getProduitsMinimal().subscribe({
      next: (p) => this.produits = p,
    });
    this.addLine();
  }

  addLine(): void {
    this.lines.push({ produitId: null, typeMouvement: 'sortie', quantite: 1, motif: '' });
  }

  removeLine(index: number): void {
    if (this.lines.length > 1) {
      this.lines.splice(index, 1);
    }
  }

  isValid(): boolean {
    return this.lines.every(l => l.produitId && l.quantite > 0);
  }

  submit(): void {
    if (!this.isValid()) return;
    this.submitting = true;

    const mouvements = this.lines.map(l => ({
      produitId: l.produitId!,
      typeMouvement: l.typeMouvement,
      quantite: l.quantite,
      motif: l.motif || undefined,
    }));

    this.mouvementService.createBatch(mouvements).subscribe({
      next: (res) => {
        this.toastService.success(res.message);
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Erreur lors de la création');
        this.submitting = false;
      }
    });
  }
}
