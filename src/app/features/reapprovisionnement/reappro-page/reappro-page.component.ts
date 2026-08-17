import { Component, inject, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ReapproService } from '../../../core/services/reappro.service';
import { AlerteService } from '../../../core/services/alerte.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { KpiCardComponent } from '../../../shared/components/kpi-card/kpi-card.component';
import { DemandeReappro, AlerteProduit } from '../../../core/models';
import { DemandeFormDialogComponent } from '../demande-form-dialog/demande-form-dialog.component';
import { ValidationDialogComponent } from '../validation-dialog/validation-dialog.component';
import { ReceptionDialogComponent } from '../reception-dialog/reception-dialog.component';
import { DemandeDetailDialogComponent } from '../demande-detail-dialog/demande-detail-dialog.component';

@Component({
  selector: 'app-reappro-page',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatTableModule, MatSortModule, MatPaginatorModule,
    MatButtonModule, MatButtonToggleModule, MatIconModule, MatCardModule, MatTabsModule,
    MatDialogModule, MatTooltipModule, MatFormFieldModule, MatInputModule,
    KpiCardComponent
  ],
  templateUrl: './reappro-page.component.html',
  styleUrl: './reappro-page.component.scss'
})
export class ReapproPageComponent implements OnInit, AfterViewInit {
  private reapproService = inject(ReapproService);
  private alerteService = inject(AlerteService);
  private dialog = inject(MatDialog);
  private toastService = inject(ToastService);
  authService = inject(AuthService);

  demandeDataSource = new MatTableDataSource<DemandeReappro>([]);
  alertes: AlerteProduit[] = [];

  demandeColumns = ['produit', 'demandeur', 'quantite', 'statut', 'date', 'actions'];
  alerteColumns = ['nom', 'stock', 'seuil', 'deficit', 'actions'];

  searchValue = '';
  statutFilter = '';

  @ViewChild('demandeSort') demandeSort!: MatSort;
  @ViewChild('demandePaginator') demandePaginator!: MatPaginator;

  get totalDemandes(): number {
    return this.demandeDataSource.data.length;
  }

  get enAttente(): number {
    return this.demandeDataSource.data.filter(d => d.statut === 'en_attente' || d.statut === 'auto_generee').length;
  }

  get validees(): number {
    return this.demandeDataSource.data.filter(d => d.statut === 'validee' || d.statut === 'commandee').length;
  }

  get recues(): number {
    return this.demandeDataSource.data.filter(d => d.statut === 'recue').length;
  }

  ngOnInit(): void {
    this.demandeDataSource.filterPredicate = (data: DemandeReappro, filter: string) => {
      const parsed = JSON.parse(filter);
      const search = parsed.search.toLowerCase();
      const statut = parsed.statut;

      const matchesSearch = !search ||
        data.produitNom.toLowerCase().includes(search) ||
        data.demandeurNom.toLowerCase().includes(search);

      const matchesStatut = !statut || data.statut === statut;

      return matchesSearch && matchesStatut;
    };
    this.loadData();
  }

  ngAfterViewInit(): void {
    this.demandeDataSource.sort = this.demandeSort;
    this.demandeDataSource.paginator = this.demandePaginator;
  }

  loadData(): void {
    this.loadDemandes();
    this.loadAlertes();
  }

  loadDemandes(): void {
    this.reapproService.getDemandes().subscribe({
      next: (data) => this.demandeDataSource.data = data,
      error: () => this.toastService.error('Erreur lors du chargement des demandes'),
    });
  }

  loadAlertes(): void {
    this.alerteService.getAlertes().subscribe({
      next: (data) => this.alertes = data,
      error: () => this.toastService.error('Erreur lors du chargement des alertes'),
    });
  }

  applyFilter(): void {
    this.demandeDataSource.filter = JSON.stringify({ search: this.searchValue, statut: this.statutFilter });
    if (this.demandeDataSource.paginator) {
      this.demandeDataSource.paginator.firstPage();
    }
  }

  getStatusBadge(statut: string): { label: string; cssClass: string; tooltip: string } {
    switch (statut) {
      case 'en_attente':
        return { label: 'En attente', cssClass: 'badge badge-warning', tooltip: 'En attente de validation par un gérant' };
      case 'auto_generee':
        return { label: 'Auto-générée', cssClass: 'badge badge-info', tooltip: 'Générée automatiquement suite à une rupture de stock' };
      case 'validee':
        return { label: 'Validée', cssClass: 'badge badge-success', tooltip: 'Approuvée par le gérant, en attente de réception' };
      case 'rejetee':
        return { label: 'Rejetée', cssClass: 'badge badge-danger', tooltip: 'Demande refusée par le gérant' };
      case 'commandee':
        return { label: 'Commandée', cssClass: 'badge badge-info', tooltip: 'Commande passée auprès du fournisseur' };
      case 'recue':
        return { label: 'Reçue', cssClass: 'badge badge-secondary', tooltip: 'Marchandise reçue et stock mis à jour' };
      default:
        return { label: statut, cssClass: 'badge', tooltip: '' };
    }
  }

  canValidate(demande: DemandeReappro): boolean {
    return this.authService.isGerant() && (demande.statut === 'en_attente' || demande.statut === 'auto_generee');
  }

  canReceive(demande: DemandeReappro): boolean {
    return this.authService.isGerant() && demande.statut === 'validee';
  }

  openCreateDialog(): void {
    const dialogRef = this.dialog.open(DemandeFormDialogComponent, {
      width: '550px',
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadData();
    });
  }

  openCreateFromAlerte(alerte: AlerteProduit): void {
    const dialogRef = this.dialog.open(DemandeFormDialogComponent, {
      width: '550px',
      data: { produitId: alerte.id, quantiteSuggestion: alerte.deficit },
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadData();
    });
  }

  openDetailDialog(demande: DemandeReappro): void {
    this.dialog.open(DemandeDetailDialogComponent, {
      width: '600px',
      data: demande,
    });
  }

  openValidationDialog(demande: DemandeReappro): void {
    const dialogRef = this.dialog.open(ValidationDialogComponent, {
      width: '550px',
      data: demande,
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadData();
    });
  }

  openReceptionDialog(demande: DemandeReappro): void {
    const dialogRef = this.dialog.open(ReceptionDialogComponent, {
      width: '550px',
      data: demande,
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadData();
    });
  }
}
