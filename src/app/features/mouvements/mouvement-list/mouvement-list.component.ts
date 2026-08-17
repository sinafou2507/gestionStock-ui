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
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MouvementService } from '../../../core/services/mouvement.service';
import { ProduitService } from '../../../core/services/produit.service';
import { ExportService, ExportColumn } from '../../../core/services/export.service';
import { AuthService } from '../../../core/services/auth.service';
import { TranslateService } from '../../../core/services/translate.service';
import { ToastService } from '../../../core/services/toast.service';
import { FcfaPipe } from '../../../shared/pipes/fcfa.pipe';
import { Mouvement, ProduitMinimal } from '../../../core/models';
import { MouvementFormDialogComponent } from '../mouvement-form-dialog/mouvement-form-dialog.component';
import { BatchMouvementDialogComponent } from '../batch-mouvement-dialog/batch-mouvement-dialog.component';

@Component({
  selector: 'app-mouvement-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatTableModule, MatSortModule, MatPaginatorModule,
    MatButtonModule, MatButtonToggleModule, MatIconModule, MatCardModule,
    MatDialogModule, MatTooltipModule, MatFormFieldModule, MatInputModule,
    MatDatepickerModule, MatNativeDateModule, MatSelectModule, FcfaPipe
  ],
  templateUrl: './mouvement-list.component.html',
  styleUrl: './mouvement-list.component.scss'
})
export class MouvementListComponent implements OnInit, AfterViewInit {
  private mouvementService = inject(MouvementService);
  private produitService = inject(ProduitService);
  private exportService = inject(ExportService);
  private dialog = inject(MatDialog);
  private toastService = inject(ToastService);
  authService = inject(AuthService);
  ts = inject(TranslateService);

  dataSource = new MatTableDataSource<Mouvement>([]);
  displayedColumns = ['produit', 'utilisateur', 'type', 'quantite', 'valeur', 'motif', 'date'];
  loading = true;
  searchValue = '';
  typeFilter: '' | 'entree' | 'sortie' = '';
  dateFrom: Date | null = null;
  dateTo: Date | null = null;
  produitFilter: number | null = null;
  produits: ProduitMinimal[] = [];

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnInit(): void {
    this.dataSource.filterPredicate = (data: Mouvement, filter: string) => {
      const parsed = JSON.parse(filter);
      const search = parsed.search.toLowerCase();
      const type = parsed.type;
      const dateFrom = parsed.dateFrom ? new Date(parsed.dateFrom) : null;
      const dateTo = parsed.dateTo ? new Date(parsed.dateTo) : null;
      const produitId = parsed.produitId;

      const matchesSearch = !search ||
        data.produitNom.toLowerCase().includes(search) ||
        data.utilisateurNom.toLowerCase().includes(search) ||
        (data.motif || '').toLowerCase().includes(search);

      const matchesType = !type || data.typeMouvement === type;

      const dataDate = new Date(data.dateMouvement);
      const matchesDateFrom = !dateFrom || dataDate >= dateFrom;
      const matchesDateTo = !dateTo || dataDate <= new Date(dateTo.getTime() + 86400000);

      const matchesProduit = !produitId || data.produitId === produitId;

      return matchesSearch && matchesType && matchesDateFrom && matchesDateTo && matchesProduit;
    };
    this.loadMouvements();
    this.produitService.getProduitsMinimal().subscribe({
      next: (p) => this.produits = p,
    });
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
  }

  loadMouvements(): void {
    this.loading = true;
    this.mouvementService.getMouvements().subscribe({
      next: (data) => {
        this.dataSource.data = data;
        this.loading = false;
      },
      error: () => {
        this.toastService.error('Erreur lors du chargement des mouvements');
        this.loading = false;
      },
    });
  }

  applyFilter(): void {
    this.dataSource.filter = JSON.stringify({
      search: this.searchValue,
      type: this.typeFilter,
      dateFrom: this.dateFrom?.toISOString() || null,
      dateTo: this.dateTo?.toISOString() || null,
      produitId: this.produitFilter,
    });
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  clearFilters(): void {
    this.searchValue = '';
    this.typeFilter = '';
    this.dateFrom = null;
    this.dateTo = null;
    this.produitFilter = null;
    this.applyFilter();
  }

  // ─── KPI helpers ───
  getTotalEntrees(): number {
    return this.dataSource.data.filter(m => m.typeMouvement === 'entree').length;
  }

  getTotalSorties(): number {
    return this.dataSource.data.filter(m => m.typeMouvement === 'sortie').length;
  }

  getValeurTotale(): number {
    return this.dataSource.data.reduce((sum, m) => sum + (m.valeur || 0), 0);
  }

  // ─── Dialogs ───
  openCreateDialog(): void {
    const dialogRef = this.dialog.open(MouvementFormDialogComponent, {
      width: '500px',
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadMouvements();
    });
  }

  openBatchDialog(): void {
    const dialogRef = this.dialog.open(BatchMouvementDialogComponent, {
      width: '700px',
      maxHeight: '80vh',
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadMouvements();
    });
  }

  exportCsv(): void {
    const columns: ExportColumn[] = [
      { key: 'produitNom', label: 'Produit' },
      { key: 'utilisateurNom', label: 'Utilisateur' },
      { key: 'typeMouvement', label: 'Type', transform: (v) => v === 'sortie' ? 'Sortie' : 'Entrée' },
      { key: 'quantite', label: 'Quantité' },
      { key: 'valeur', label: 'Valeur (FCFA)' },
      { key: 'motif', label: 'Motif' },
      { key: 'dateMouvement', label: 'Date' },
    ];
    this.exportService.exportToCsv('mouvements', this.dataSource.filteredData, columns);
    this.toastService.success('Export CSV téléchargé');
  }

  // ─── Print ───
  printList(): void {
    const data = this.dataSource.filteredData;
    const now = new Date();
    const dateStr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timeStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const formatFcfa = (n: number) => n.toLocaleString('fr-FR') + ' FCFA';

    const totalMouvements = data.length;
    const totalEntrees = data.filter(m => m.typeMouvement === 'entree').length;
    const totalSorties = data.filter(m => m.typeMouvement === 'sortie').length;
    const valeurTotale = data.reduce((s, m) => s + (m.valeur || 0), 0);

    const rows = data.map((m, i) => `
      <tr>
        <td style="text-align:center;color:#6b7280;font-size:12px;">${i + 1}</td>
        <td style="font-weight:600;color:#1a1a2e;">${m.produitNom}</td>
        <td>${m.utilisateurNom}</td>
        <td style="text-align:center;">
          <span style="padding:3px 10px;border-radius:12px;font-size:11px;font-weight:600;
            background:${m.typeMouvement === 'sortie' ? '#fef2f2' : '#ecfdf5'};
            color:${m.typeMouvement === 'sortie' ? '#dc2626' : '#059669'};">
            ${m.typeMouvement === 'sortie' ? 'Sortie' : 'Entrée'}
          </span>
        </td>
        <td style="text-align:center;font-weight:700;">${m.quantite}</td>
        <td style="text-align:right;font-weight:600;">${formatFcfa(m.valeur || 0)}</td>
        <td>${m.motif || '-'}</td>
        <td style="font-size:12px;color:#6b7280;">${new Date(m.dateMouvement).toLocaleDateString('fr-FR')} ${new Date(m.dateMouvement).toLocaleTimeString('fr-FR', {hour:'2-digit',minute:'2-digit'})}</td>
      </tr>
    `).join('');

    const html = `
      <!DOCTYPE html>
      <html lang="fr">
      <head>
        <meta charset="UTF-8">
        <title>Mouvements de Stock - MAHAMANE MULTI SERVICES</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; padding: 30px; }

          .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 3px solid #1a1a2e; padding-bottom: 20px; margin-bottom: 24px; }
          .logo-section { display: flex; align-items: center; gap: 16px; }
          .logo-section img { height: 60px; }
          .company-name { font-size: 22px; font-weight: 800; color: #1a1a2e; }
          .company-subtitle { font-size: 12px; color: #6b7280; }
          .doc-info { text-align: right; }
          .doc-title { font-size: 18px; font-weight: 700; color: #1a1a2e; margin-bottom: 4px; }
          .doc-date { font-size: 12px; color: #6b7280; }

          .kpi-bar { display: flex; gap: 12px; margin-bottom: 24px; }
          .kpi-item { flex: 1; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 10px; padding: 12px 16px; text-align: center; }
          .kpi-value { font-size: 22px; font-weight: 800; color: #1a1a2e; }
          .kpi-label { font-size: 11px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; }
          .kpi-green .kpi-value { color: #059669; }
          .kpi-red .kpi-value { color: #dc2626; }
          .kpi-purple .kpi-value { color: #9333ea; }

          table { width: 100%; border-collapse: collapse; font-size: 13px; }
          thead th { background: #1a1a2e; color: white; padding: 10px 12px; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.8px; font-weight: 700; }
          thead th:first-child { border-radius: 8px 0 0 0; }
          thead th:last-child { border-radius: 0 8px 0 0; }
          tbody td { padding: 10px 12px; border-bottom: 1px solid #f0f0f0; }
          tbody tr:nth-child(even) { background: #f9fafb; }
          tbody tr:hover { background: #f0f4ff; }

          .footer { margin-top: 30px; padding-top: 16px; border-top: 2px solid #e5e7eb; display: flex; justify-content: space-between; font-size: 11px; color: #9ca3af; }

          @media print {
            body { padding: 15px; }
            .kpi-item { break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo-section">
            <img src="${window.location.origin}/assets/images/logo.jpeg" alt="Logo" onerror="this.style.display='none'">
            <div>
              <div class="company-name">MAHAMANE MULTI SERVICES</div>
              <div class="company-subtitle">Gestion de Stock</div>
            </div>
          </div>
          <div class="doc-info">
            <div class="doc-title">Mouvements de Stock</div>
            <div class="doc-date">Imprimé le ${dateStr} à ${timeStr}</div>
          </div>
        </div>

        <div class="kpi-bar">
          <div class="kpi-item">
            <div class="kpi-value">${totalMouvements}</div>
            <div class="kpi-label">Total mouvements</div>
          </div>
          <div class="kpi-item kpi-green">
            <div class="kpi-value">${totalEntrees}</div>
            <div class="kpi-label">Entrées</div>
          </div>
          <div class="kpi-item kpi-red">
            <div class="kpi-value">${totalSorties}</div>
            <div class="kpi-label">Sorties</div>
          </div>
          <div class="kpi-item kpi-purple">
            <div class="kpi-value">${formatFcfa(valeurTotale)}</div>
            <div class="kpi-label">Valeur totale</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="text-align:center;width:40px;">#</th>
              <th>Produit</th>
              <th>Utilisateur</th>
              <th style="text-align:center;">Type</th>
              <th style="text-align:center;">Quantité</th>
              <th style="text-align:right;">Valeur</th>
              <th>Motif</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>

        <div class="footer">
          <span>MAHAMANE MULTI SERVICES - Mouvements de stock</span>
          <span>Page 1 | ${dateStr}</span>
        </div>
      </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
      setTimeout(() => {
        printWindow.print();
      }, 300);
    }
  }
}
