import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FcfaPipe } from '../../../shared/pipes/fcfa.pipe';

export interface ReglementDialogData {
  resteAPayer: number;
  montantTotal: number;
  montantPaye: number;
}

export interface ReglementDialogResult {
  montant: number;
  modePaiement: string;
  reference?: string;
  notes?: string;
}

@Component({
  selector: 'app-reglement-dialog',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatDialogModule, MatButtonModule,
    MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatTooltipModule, FcfaPipe
  ],
  templateUrl: './reglement-dialog.component.html',
  styleUrl: './reglement-dialog.component.scss'
})
export class ReglementDialogComponent {
  private dialogRef = inject(MatDialogRef<ReglementDialogComponent>);
  data: ReglementDialogData = inject(MAT_DIALOG_DATA);

  montant: number = 0;
  modePaiement = 'especes';
  reference = '';
  notes = '';

  modesPaiement = [
    { value: 'especes', label: 'Espèces', icon: 'payments' },
    { value: 'cheque', label: 'Chèque', icon: 'account_balance' },
    { value: 'virement', label: 'Virement bancaire', icon: 'swap_horiz' },
    { value: 'mobile', label: 'Mobile Money', icon: 'phone_android' },
  ];

  constructor() {
    this.montant = this.data.resteAPayer;
  }

  get isValid(): boolean {
    return this.montant > 0 && this.montant <= this.data.resteAPayer && !!this.modePaiement;
  }

  get progressAfter(): number {
    if (!this.data.montantTotal) return 0;
    return Math.round(((this.data.montantPaye + this.montant) / this.data.montantTotal) * 100);
  }

  payerTout(): void {
    this.montant = this.data.resteAPayer;
  }

  confirm(): void {
    if (!this.isValid) return;
    const result: ReglementDialogResult = {
      montant: this.montant,
      modePaiement: this.modePaiement,
      reference: this.reference || undefined,
      notes: this.notes || undefined,
    };
    this.dialogRef.close(result);
  }

  cancel(): void {
    this.dialogRef.close(null);
  }
}
