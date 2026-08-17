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
import { MatSelectModule } from '@angular/material/select';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ProduitService } from '../../../core/services/produit.service';
import { CategorieService } from '../../../core/services/categorie.service';
import { ExportService, ExportColumn } from '../../../core/services/export.service';
import { AuthService } from '../../../core/services/auth.service';
import { TranslateService } from '../../../core/services/translate.service';
import { ToastService } from '../../../core/services/toast.service';
import { FcfaPipe } from '../../../shared/pipes/fcfa.pipe';
import { Produit, Categorie } from '../../../core/models';
import { ProduitFormDialogComponent } from '../produit-form-dialog/produit-form-dialog.component';
import { ProduitDetailDialogComponent } from '../produit-detail-dialog/produit-detail-dialog.component';
import { PrixHistoryDialogComponent } from '../prix-history-dialog/prix-history-dialog.component';

@Component({
  selector: 'app-produit-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatTableModule, MatSortModule, MatPaginatorModule,
    MatButtonModule, MatButtonToggleModule, MatIconModule, MatCardModule, MatDialogModule, MatTooltipModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, FcfaPipe
  ],
  templateUrl: './produit-list.component.html',
  styleUrl: './produit-list.component.scss'
})
export class ProduitListComponent implements OnInit, AfterViewInit {
  private produitService = inject(ProduitService);
  private categorieService = inject(CategorieService);
  private exportService = inject(ExportService);
  private dialog = inject(MatDialog);
  private toastService = inject(ToastService);
  authService = inject(AuthService);
  ts = inject(TranslateService);

  dataSource = new MatTableDataSource<Produit>([]);
  displayedColumns = ['sku', 'nom', 'categorieNom', 'prixUnitaire', 'quantiteStock', 'seuilAlerte', 'statut', 'actions'];
  loading = true;
  searchValue = '';
  selectedCategorieId: number | null = null;
  stockFilter = '';
  categories: Categorie[] = [];

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnInit(): void {
    this.dataSource.filterPredicate = (data: Produit, filter: string) => {
      const filterObj = JSON.parse(filter);
      const search = (filterObj.search || '').trim().toLowerCase();
      const catId = filterObj.categorieId;
      const stock = filterObj.stockFilter || '';

      const matchSearch = !search ||
        data.nom.toLowerCase().includes(search) ||
        (data.description || '').toLowerCase().includes(search) ||
        (data.sku || '').toLowerCase().includes(search);

      const matchCat = !catId || data.categorieId === catId;

      let matchStock = true;
      if (stock === 'ok') {
        matchStock = data.quantiteStock > data.seuilAlerte;
      } else if (stock === 'bas') {
        matchStock = data.quantiteStock > 0 && data.quantiteStock <= data.seuilAlerte;
      } else if (stock === 'rupture') {
        matchStock = data.quantiteStock === 0;
      }

      return matchSearch && matchCat && matchStock;
    };
    this.loadProduits();
    this.categorieService.getCategories().subscribe(cats => this.categories = cats);
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
  }

  loadProduits(): void {
    this.loading = true;
    this.produitService.getProduits().subscribe({
      next: (data) => {
        this.dataSource.data = data;
        this.loading = false;
      },
      error: () => {
        this.toastService.error('Erreur lors du chargement des produits');
        this.loading = false;
      },
    });
  }

  applyFilter(): void {
    this.dataSource.filter = JSON.stringify({
      search: this.searchValue,
      categorieId: this.selectedCategorieId,
      stockFilter: this.stockFilter,
    });
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  // ─── KPI helpers ───
  getEnStockCount(): number {
    return this.dataSource.data.filter(p => p.quantiteStock > p.seuilAlerte).length;
  }

  getStockBasCount(): number {
    return this.dataSource.data.filter(p => p.quantiteStock > 0 && p.quantiteStock <= p.seuilAlerte).length;
  }

  getRuptureCount(): number {
    return this.dataSource.data.filter(p => p.quantiteStock === 0).length;
  }

  getValeurTotale(): number {
    return this.dataSource.data.reduce((sum, p) => sum + (p.prixUnitaire * p.quantiteStock), 0);
  }

  getStockPercent(produit: Produit): number {
    if (produit.quantiteStock === 0) return 0;
    const max = Math.max(produit.seuilAlerte * 3, produit.quantiteStock);
    return Math.min((produit.quantiteStock / max) * 100, 100);
  }

  getStatusIcon(produit: Produit): string {
    if (produit.quantiteStock === 0 || produit.enRupture) return 'error';
    if (produit.quantiteStock <= produit.seuilAlerte) return 'warning';
    return 'check_circle';
  }

  // ─── Dialogs ───
  openCreateDialog(): void {
    const dialogRef = this.dialog.open(ProduitFormDialogComponent, {
      width: '550px',
      data: { categories: this.categories },
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadProduits();
    });
  }

  openEditDialog(produit: Produit): void {
    const dialogRef = this.dialog.open(ProduitFormDialogComponent, {
      width: '550px',
      data: { produit, categories: this.categories },
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadProduits();
    });
  }

  openDetailDialog(produit: Produit): void {
    this.dialog.open(ProduitDetailDialogComponent, {
      width: '600px',
      data: { produit },
    });
  }

  openPrixHistory(produit: Produit): void {
    this.dialog.open(PrixHistoryDialogComponent, {
      width: '650px',
      data: { produitId: produit.id, produitNom: produit.nom },
    });
  }

  getStatusBadge(produit: Produit): { label: string; cssClass: string; tooltip: string } {
    if (produit.quantiteStock === 0 || produit.enRupture) {
      return { label: 'Rupture', cssClass: 'badge badge-danger', tooltip: 'Stock épuisé - réapprovisionnement nécessaire' };
    }
    if (produit.quantiteStock <= produit.seuilAlerte) {
      return { label: 'Stock bas', cssClass: 'badge badge-warning', tooltip: 'Stock en dessous du seuil d\'alerte' };
    }
    return { label: 'En stock', cssClass: 'badge badge-success', tooltip: 'Niveau de stock normal' };
  }

  exportCsv(): void {
    const columns: ExportColumn[] = [
      { key: 'sku', label: 'SKU' },
      { key: 'nom', label: 'Nom' },
      { key: 'categorieNom', label: 'Catégorie' },
      { key: 'description', label: 'Description' },
      { key: 'prixUnitaire', label: 'Prix Unitaire (FCFA)' },
      { key: 'quantiteStock', label: 'Quantité en Stock' },
      { key: 'seuilAlerte', label: 'Seuil Alerte' },
      { key: 'codeBarres', label: 'Code-barres' },
    ];
    this.exportService.exportToCsv('produits', this.dataSource.filteredData, columns);
    this.toastService.success('Export CSV téléchargé');
  }

  // ─── Print ───
  printList(): void {
    const data = this.dataSource.filteredData;
    const now = new Date();
    const dateStr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timeStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const formatFcfa = (n: number) => n.toLocaleString('fr-FR') + ' FCFA';

    const totalProduits = data.length;
    const enStock = data.filter(p => p.quantiteStock > p.seuilAlerte).length;
    const stockBas = data.filter(p => p.quantiteStock > 0 && p.quantiteStock <= p.seuilAlerte).length;
    const rupture = data.filter(p => p.quantiteStock === 0).length;
    const valeurTotale = data.reduce((s, p) => s + (p.prixUnitaire * p.quantiteStock), 0);

    const rows = data.map((p, i) => `
      <tr>
        <td style="text-align:center;color:#6b7280;font-size:12px;">${i + 1}</td>
        <td style="font-family:'Courier New',monospace;font-size:12px;color:#6366f1;font-weight:600;">${p.sku || '-'}</td>
        <td style="font-weight:600;color:#1a1a2e;">${p.nom}</td>
        <td>${p.categorieNom || '-'}</td>
        <td style="text-align:right;font-weight:600;">${formatFcfa(p.prixUnitaire)}</td>
        <td style="text-align:center;font-weight:700;color:${p.quantiteStock === 0 ? '#dc2626' : p.quantiteStock <= p.seuilAlerte ? '#ea580c' : '#059669'};">${p.quantiteStock}</td>
        <td style="text-align:center;color:#6b7280;">${p.seuilAlerte}</td>
        <td style="text-align:center;">
          <span style="padding:3px 10px;border-radius:12px;font-size:11px;font-weight:600;
            background:${p.quantiteStock === 0 ? '#fef2f2' : p.quantiteStock <= p.seuilAlerte ? '#fff7ed' : '#ecfdf5'};
            color:${p.quantiteStock === 0 ? '#dc2626' : p.quantiteStock <= p.seuilAlerte ? '#ea580c' : '#059669'};">
            ${p.quantiteStock === 0 ? 'Rupture' : p.quantiteStock <= p.seuilAlerte ? 'Stock bas' : 'En stock'}
          </span>
        </td>
      </tr>
    `).join('');

    const html = `
      <!DOCTYPE html>
      <html lang="fr">
      <head>
        <meta charset="UTF-8">
        <title>Liste des Produits - MAHAMANE MULTI SERVICES</title>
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
          .kpi-orange .kpi-value { color: #ea580c; }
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
            <div class="doc-title">Liste des Produits</div>
            <div class="doc-date">Imprimé le ${dateStr} à ${timeStr}</div>
          </div>
        </div>

        <div class="kpi-bar">
          <div class="kpi-item">
            <div class="kpi-value">${totalProduits}</div>
            <div class="kpi-label">Total produits</div>
          </div>
          <div class="kpi-item kpi-green">
            <div class="kpi-value">${enStock}</div>
            <div class="kpi-label">En stock</div>
          </div>
          <div class="kpi-item kpi-orange">
            <div class="kpi-value">${stockBas}</div>
            <div class="kpi-label">Stock bas</div>
          </div>
          <div class="kpi-item kpi-red">
            <div class="kpi-value">${rupture}</div>
            <div class="kpi-label">En rupture</div>
          </div>
          <div class="kpi-item kpi-purple">
            <div class="kpi-value">${formatFcfa(valeurTotale)}</div>
            <div class="kpi-label">Valeur du stock</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="text-align:center;width:40px;">#</th>
              <th>SKU</th>
              <th>Produit</th>
              <th>Catégorie</th>
              <th style="text-align:right;">Prix Unitaire</th>
              <th style="text-align:center;">Stock</th>
              <th style="text-align:center;">Seuil</th>
              <th style="text-align:center;">Statut</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>

        <div class="footer">
          <span>MAHAMANE MULTI SERVICES - Liste des produits</span>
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
