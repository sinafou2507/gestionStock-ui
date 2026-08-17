import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { InventaireService } from '../../../core/services/inventaire.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { Inventaire, LigneInventaire } from '../../../core/models';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-inventaire-detail',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterModule, MatButtonModule, MatIconModule,
    MatCardModule, MatTableModule, MatFormFieldModule, MatInputModule, MatTooltipModule
  ],
  templateUrl: './inventaire-detail.component.html',
  styleUrl: './inventaire-detail.component.scss'
})
export class InventaireDetailComponent implements OnInit {
  private inventaireService = inject(InventaireService);
  private toastService = inject(ToastService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private dialog = inject(MatDialog);
  authService = inject(AuthService);

  inventaire: Inventaire | null = null;
  loading = true;
  saving = false;
  actionLoading = false;
  displayedColumns = ['produitNom', 'quantiteTheorique', 'quantiteComptee', 'ecart', 'notes'];

  get isEditable(): boolean {
    return this.inventaire?.statut === 'en_cours';
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadInventaire(+id);
    }
  }

  loadInventaire(id: number): void {
    this.loading = true;
    this.inventaireService.getInventaire(id).subscribe({
      next: (data) => {
        this.inventaire = data;
        this.loading = false;
      },
      error: () => {
        this.toastService.error('Erreur lors du chargement de l\'inventaire');
        this.loading = false;
        this.router.navigate(['/inventaires']);
      },
    });
  }

  onQuantiteChange(ligne: LigneInventaire): void {
    if (ligne.quantiteComptee !== null && ligne.quantiteComptee !== undefined) {
      ligne.ecart = ligne.quantiteComptee - ligne.quantiteTheorique;
    } else {
      ligne.ecart = 0;
    }
  }

  getEcartClass(ecart: number): string {
    if (ecart < 0) return 'ecart-negative';
    if (ecart > 0) return 'ecart-positive';
    return 'ecart-zero';
  }

  getStatutBadge(statut: string): { label: string; cssClass: string } {
    switch (statut) {
      case 'en_cours': return { label: 'En cours', cssClass: 'badge badge-warning' };
      case 'valide': return { label: 'Validé', cssClass: 'badge badge-success' };
      case 'annule': return { label: 'Annulé', cssClass: 'badge badge-danger' };
      default: return { label: statut, cssClass: 'badge badge-grey' };
    }
  }

  saveLignes(): void {
    if (!this.inventaire || !this.inventaire.lignes) return;
    this.saving = true;
    const lignesData = this.inventaire.lignes.map(l => ({
      id: l.id,
      quantiteComptee: l.quantiteComptee,
      notes: l.notes,
    }));
    this.inventaireService.updateLignes(this.inventaire.id, lignesData).subscribe({
      next: () => {
        this.toastService.success('Lignes sauvegardées');
        this.saving = false;
      },
      error: () => {
        this.toastService.error('Erreur lors de la sauvegarde');
        this.saving = false;
      },
    });
  }

  valider(): void {
    if (!this.inventaire) return;
    this.dialog.open(ConfirmDialogComponent, {
      width: '440px',
      data: {
        title: 'Confirmer la validation',
        message: 'Valider cet inventaire ? Les écarts seront appliqués au stock.',
        icon: 'check_circle',
        color: 'success',
        confirmText: 'Valider',
        cancelText: 'Annuler'
      } as ConfirmDialogData
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.actionLoading = true;
      this.inventaireService.validerInventaire(this.inventaire!.id).subscribe({
        next: () => {
          this.toastService.success('Inventaire validé');
          this.loadInventaire(this.inventaire!.id);
          this.actionLoading = false;
        },
        error: () => {
          this.toastService.error('Erreur lors de la validation');
          this.actionLoading = false;
        },
      });
    });
  }

  annuler(): void {
    if (!this.inventaire) return;
    this.dialog.open(ConfirmDialogComponent, {
      width: '440px',
      data: {
        title: 'Confirmer l\'annulation',
        message: 'Annuler cet inventaire ? Cette action est irréversible.',
        icon: 'cancel',
        color: 'warn',
        confirmText: 'Annuler l\'inventaire',
        cancelText: 'Retour'
      } as ConfirmDialogData
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.actionLoading = true;
      this.inventaireService.annulerInventaire(this.inventaire!.id).subscribe({
        next: () => {
          this.toastService.success('Inventaire annulé');
          this.loadInventaire(this.inventaire!.id);
          this.actionLoading = false;
        },
        error: () => {
          this.toastService.error('Erreur lors de l\'annulation');
          this.actionLoading = false;
        },
      });
    });
  }
}
