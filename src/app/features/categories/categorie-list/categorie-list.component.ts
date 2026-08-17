import { Component, inject, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CategorieService } from '../../../core/services/categorie.service';
import { ExportService, ExportColumn } from '../../../core/services/export.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { TranslateService } from '../../../core/services/translate.service';
import { Categorie } from '../../../core/models';
import { CategorieFormDialogComponent } from '../categorie-form-dialog/categorie-form-dialog.component';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-categorie-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatTableModule, MatSortModule, MatPaginatorModule,
    MatButtonModule, MatIconModule, MatCardModule, MatDialogModule, MatTooltipModule,
    MatFormFieldModule, MatInputModule
  ],
  templateUrl: './categorie-list.component.html',
  styleUrl: './categorie-list.component.scss'
})
export class CategorieListComponent implements OnInit, AfterViewInit {
  private categorieService = inject(CategorieService);
  private exportService = inject(ExportService);
  private dialog = inject(MatDialog);
  private toastService = inject(ToastService);
  authService = inject(AuthService);
  ts = inject(TranslateService);

  dataSource = new MatTableDataSource<Categorie>([]);
  displayedColumns = ['nom', 'description', 'nbProduits', 'actions'];
  loading = true;
  searchValue = '';

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnInit(): void {
    this.dataSource.filterPredicate = (data: Categorie, filter: string) => {
      const search = filter.trim().toLowerCase();
      return data.nom.toLowerCase().includes(search) ||
        (data.description || '').toLowerCase().includes(search);
    };
    this.loadCategories();
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
  }

  loadCategories(): void {
    this.loading = true;
    this.categorieService.getCategories().subscribe({
      next: (data) => {
        this.dataSource.data = data;
        this.loading = false;
      },
      error: () => {
        this.toastService.error('Erreur lors du chargement des catégories');
        this.loading = false;
      },
    });
  }

  applyFilter(): void {
    this.dataSource.filter = this.searchValue;
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  // ─── KPI helpers ───
  getProduitsCategorisesCount(): number {
    return this.dataSource.data.reduce((sum, c) => sum + (c.nbProduits || 0), 0);
  }

  getSansCategorieCount(): number {
    return this.dataSource.data.filter(c => (c.nbProduits || 0) === 0).length;
  }

  // ─── Dialogs ───
  openCreateDialog(): void {
    const dialogRef = this.dialog.open(CategorieFormDialogComponent, {
      width: '500px',
      data: {},
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadCategories();
    });
  }

  openEditDialog(categorie: Categorie): void {
    const dialogRef = this.dialog.open(CategorieFormDialogComponent, {
      width: '500px',
      data: { categorie },
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadCategories();
    });
  }

  deleteCategorie(categorie: Categorie): void {
    this.dialog.open(ConfirmDialogComponent, {
      width: '440px',
      data: {
        title: 'Confirmer la suppression',
        message: `Supprimer la catégorie "${categorie.nom}" ?`,
        icon: 'delete_forever',
        color: 'warn',
        confirmText: 'Supprimer',
        cancelText: 'Annuler'
      } as ConfirmDialogData
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.categorieService.deleteCategorie(categorie.id).subscribe({
        next: () => {
          this.toastService.success('Catégorie supprimée');
          this.loadCategories();
        },
        error: (err) => {
          this.toastService.error(err.error?.message || 'Erreur lors de la suppression');
        },
      });
    });
  }

  exportCsv(): void {
    const columns: ExportColumn[] = [
      { key: 'nom', label: 'Nom' },
      { key: 'description', label: 'Description' },
      { key: 'nbProduits', label: 'Nombre de Produits' },
    ];
    this.exportService.exportToCsv('categories', this.dataSource.filteredData, columns);
    this.toastService.success('Export CSV téléchargé');
  }

  // ─── Print ───
  printList(): void {
    const data = this.dataSource.filteredData;
    const now = new Date();
    const dateStr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timeStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

    const totalCategories = data.length;
    const produitsCategorises = data.reduce((sum, c) => sum + (c.nbProduits || 0), 0);
    const sansCategorie = data.filter(c => (c.nbProduits || 0) === 0).length;

    const rows = data.map((c, i) => `<tr>
      <td style="text-align:center;color:#6b7280;">${i + 1}</td>
      <td><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${c.couleur || '#6366f1'};margin-right:8px;vertical-align:middle;"></span><strong>${c.nom}</strong></td>
      <td>${c.description || '-'}</td>
      <td style="text-align:center;">${c.nbProduits || 0}</td>
    </tr>`).join('');

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Catégories - MAHAMANE MULTI SERVICES</title>
    <style>
      * { margin:0; padding:0; box-sizing:border-box; }
      body { font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif; color:#333; padding:30px; }
      .header { display:flex; align-items:center; justify-content:space-between; border-bottom:3px solid #1a1a2e; padding-bottom:20px; margin-bottom:24px; }
      .logo-section { display:flex; align-items:center; gap:16px; }
      .logo-section img { height:60px; }
      .company-name { font-size:22px; font-weight:800; color:#1a1a2e; }
      .company-subtitle { font-size:12px; color:#6b7280; }
      .doc-info { text-align:right; }
      .doc-title { font-size:18px; font-weight:700; color:#1a1a2e; margin-bottom:4px; }
      .doc-date { font-size:12px; color:#6b7280; }
      .kpi-bar { display:flex; gap:12px; margin-bottom:24px; }
      .kpi-item { flex:1; background:#f9fafb; border:1px solid #e5e7eb; border-radius:10px; padding:12px 16px; text-align:center; }
      .kpi-value { font-size:22px; font-weight:800; color:#1a1a2e; }
      .kpi-label { font-size:11px; color:#6b7280; text-transform:uppercase; letter-spacing:0.5px; }
      .kpi-green .kpi-value { color:#059669; }
      .kpi-orange .kpi-value { color:#ea580c; }
      table { width:100%; border-collapse:collapse; font-size:13px; }
      thead th { background:#1a1a2e; color:white; padding:10px 12px; text-align:left; font-size:11px; text-transform:uppercase; letter-spacing:0.8px; font-weight:700; }
      thead th:first-child { border-radius:8px 0 0 0; }
      thead th:last-child { border-radius:0 8px 0 0; }
      tbody td { padding:10px 12px; border-bottom:1px solid #f0f0f0; }
      tbody tr:nth-child(even) { background:#f9fafb; }
      tbody tr:hover { background:#f0f4ff; }
      .footer { margin-top:30px; padding-top:16px; border-top:2px solid #e5e7eb; display:flex; justify-content:space-between; font-size:11px; color:#9ca3af; }
      @media print {
        body { padding:15px; }
        .kpi-item { break-inside:avoid; }
      }
    </style></head><body>
    <div class="header">
      <div class="logo-section">
        <img src="${window.location.origin}/assets/images/logo.jpeg" alt="Logo" onerror="this.style.display='none'">
        <div><div class="company-name">MAHAMANE MULTI SERVICES</div><div class="company-subtitle">Gestion de Stock</div></div>
      </div>
      <div class="doc-info">
        <div class="doc-title">Liste des Catégories</div>
        <div class="doc-date">Imprimé le ${dateStr} à ${timeStr}</div>
      </div>
    </div>
    <div class="kpi-bar">
      <div class="kpi-item"><div class="kpi-value">${totalCategories}</div><div class="kpi-label">Total catégories</div></div>
      <div class="kpi-item kpi-green"><div class="kpi-value">${produitsCategorises}</div><div class="kpi-label">Produits catégorisés</div></div>
      <div class="kpi-item kpi-orange"><div class="kpi-value">${sansCategorie}</div><div class="kpi-label">Sans catégorie</div></div>
    </div>
    <table><thead><tr><th style="text-align:center;width:40px;">#</th><th>Catégorie</th><th>Description</th><th style="text-align:center;">Produits</th></tr></thead>
    <tbody>${rows}</tbody></table>
    <div class="footer"><span>MAHAMANE MULTI SERVICES - Catégories</span><span>Page 1 | ${dateStr}</span></div>
    </body></html>`;

    const w = window.open('', '_blank');
    if (w) { w.document.write(html); w.document.close(); setTimeout(() => w.print(), 300); }
  }
}
