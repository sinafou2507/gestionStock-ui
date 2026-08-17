import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { LigneBonCommande } from '../../../core/models';

export interface ReceptionDialogData {
  lignes: LigneBonCommande[];
}

interface ReceptionLine {
  ligneId: number;
  produitNom: string;
  quantiteCommandee: number;
  quantiteRecue: number;
  resteARecevoir: number;
  quantite: number;
}

@Component({
  selector: 'app-reception-dialog',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatDialogModule, MatButtonModule,
    MatIconModule, MatFormFieldModule, MatInputModule, MatTooltipModule
  ],
  templateUrl: './reception-dialog.component.html',
  styleUrl: './reception-dialog.component.scss'
})
export class ReceptionDialogComponent {
  private dialogRef = inject(MatDialogRef<ReceptionDialogComponent>);
  private data: ReceptionDialogData = inject(MAT_DIALOG_DATA);

  lignes: ReceptionLine[] = [];

  constructor() {
    this.lignes = this.data.lignes.map(l => ({
      ligneId: l.id!,
      produitNom: l.produitNom || '',
      quantiteCommandee: l.quantiteCommandee,
      quantiteRecue: l.quantiteRecue,
      resteARecevoir: l.quantiteCommandee - l.quantiteRecue,
      quantite: l.quantiteCommandee - l.quantiteRecue,
    }));
  }

  get hasValidQuantity(): boolean {
    return this.lignes.some(l => l.quantite > 0);
  }

  getProgress(ligne: ReceptionLine): number {
    if (!ligne.quantiteCommandee) return 0;
    return Math.round(((ligne.quantiteRecue + ligne.quantite) / ligne.quantiteCommandee) * 100);
  }

  confirm(): void {
    const receptions = this.lignes
      .filter(l => l.quantite > 0)
      .map(l => ({ ligneId: l.ligneId, quantite: l.quantite }));
    this.dialogRef.close(receptions);
  }

  cancel(): void {
    this.dialogRef.close(null);
  }
}
