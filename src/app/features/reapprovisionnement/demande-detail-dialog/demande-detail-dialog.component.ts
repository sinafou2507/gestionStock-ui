import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FcfaPipe } from '../../../shared/pipes/fcfa.pipe';
import { DemandeReappro } from '../../../core/models';

@Component({
  selector: 'app-demande-detail-dialog',
  standalone: true,
  imports: [
    CommonModule, MatDialogModule, MatButtonModule, MatIconModule, FcfaPipe
  ],
  templateUrl: './demande-detail-dialog.component.html',
  styleUrl: './demande-detail-dialog.component.scss'
})
export class DemandeDetailDialogComponent {
  demande: DemandeReappro = inject(MAT_DIALOG_DATA);

  getStatusBadge(statut: string): { label: string; cssClass: string } {
    switch (statut) {
      case 'en_attente':
        return { label: 'En attente', cssClass: 'badge badge-warning' };
      case 'auto_generee':
        return { label: 'Auto-générée', cssClass: 'badge badge-info' };
      case 'validee':
        return { label: 'Validée', cssClass: 'badge badge-success' };
      case 'rejetee':
        return { label: 'Rejetée', cssClass: 'badge badge-danger' };
      case 'commandee':
        return { label: 'Commandée', cssClass: 'badge badge-info' };
      case 'recue':
        return { label: 'Reçue', cssClass: 'badge badge-secondary' };
      default:
        return { label: statut, cssClass: 'badge' };
    }
  }
}
