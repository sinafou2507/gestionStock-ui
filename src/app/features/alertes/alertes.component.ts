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
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { AlerteService } from '../../core/services/alerte.service';
import { AuthService } from '../../core/services/auth.service';
import { TranslateService } from '../../core/services/translate.service';
import { FcfaPipe } from '../../shared/pipes/fcfa.pipe';
import { AlerteProduit, StockForecast } from '../../core/models';
import { MatTabsModule } from '@angular/material/tabs';

@Component({
  selector: 'app-alertes',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatTableModule, MatSortModule, MatPaginatorModule,
    MatButtonModule, MatIconModule, MatCardModule, MatFormFieldModule, MatInputModule,
    MatTooltipModule, MatTabsModule, RouterLink, FcfaPipe
  ],
  templateUrl: './alertes.component.html',
  styleUrl: './alertes.component.scss'
})
export class AlertesComponent implements OnInit, AfterViewInit {
  private alerteService = inject(AlerteService);
  authService = inject(AuthService);
  ts = inject(TranslateService);

  dataSource = new MatTableDataSource<AlerteProduit>([]);
  displayedColumns = ['nom', 'stock', 'seuil', 'deficit', 'prix', 'statut', 'actions'];
  searchValue = '';

  forecasts: StockForecast[] = [];
  forecastColumns = ['nom', 'stock', 'conso', 'jours', 'dateRupture'];

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnInit(): void {
    this.dataSource.filterPredicate = (data: AlerteProduit, filter: string) => {
      const search = filter.trim().toLowerCase();
      return data.nom.toLowerCase().includes(search);
    };
    this.alerteService.getAlertes().subscribe({
      next: (data) => this.dataSource.data = data,
    });
    this.alerteService.getForecasts().subscribe({
      next: (data) => this.forecasts = data,
    });
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
  }

  applyFilter(): void {
    this.dataSource.filter = this.searchValue;
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  // ─── KPI helpers ───
  getRuptureCount(): number {
    return this.dataSource.data.filter(a => a.quantiteStock === 0).length;
  }

  getStockBasCount(): number {
    return this.dataSource.data.filter(a => a.quantiteStock > 0).length;
  }

  getForecastColor(jours: number | null): string {
    if (jours === null) return 'forecast-safe';
    if (jours < 7) return 'forecast-critical';
    if (jours < 14) return 'forecast-warning';
    return 'forecast-safe';
  }

  // ─── Print ───
  printList(): void {
    const data = this.dataSource.filteredData;
    const now = new Date();
    const dateStr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timeStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const formatFcfa = (n: number) => n.toLocaleString('fr-FR') + ' FCFA';

    const totalAlertes = data.length;
    const ruptures = data.filter(a => a.quantiteStock === 0).length;
    const stockBas = data.filter(a => a.quantiteStock > 0).length;

    const rows = data.map((a, i) => `
      <tr>
        <td style="text-align:center;color:#6b7280;font-size:12px;">${i + 1}</td>
        <td style="font-weight:600;color:#1a1a2e;">${a.nom}</td>
        <td style="text-align:center;font-weight:700;color:${a.quantiteStock === 0 ? '#dc2626' : '#ea580c'};">${a.quantiteStock}</td>
        <td style="text-align:center;color:#6b7280;">${a.seuilAlerte}</td>
        <td style="text-align:center;">
          <span style="padding:3px 10px;border-radius:12px;font-size:11px;font-weight:600;background:#fef2f2;color:#dc2626;">-${a.deficit}</span>
        </td>
        <td style="text-align:right;font-weight:600;">${formatFcfa(a.prixUnitaire)}</td>
        <td style="text-align:center;">
          <span style="padding:3px 10px;border-radius:12px;font-size:11px;font-weight:600;
            background:${a.demandeExistante ? '#eff6ff' : '#fff7ed'};
            color:${a.demandeExistante ? '#2563eb' : '#ea580c'};">
            ${a.demandeExistante ? 'En cours' : 'Aucune'}
          </span>
        </td>
      </tr>
    `).join('');

    const html = `
      <!DOCTYPE html>
      <html lang="fr">
      <head>
        <meta charset="UTF-8">
        <title>Alertes de Stock - MAHAMANE MULTI SERVICES</title>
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
          .kpi-red .kpi-value { color: #dc2626; }
          .kpi-orange .kpi-value { color: #ea580c; }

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
            <div class="doc-title">Alertes de Stock</div>
            <div class="doc-date">Imprimé le ${dateStr} à ${timeStr}</div>
          </div>
        </div>

        <div class="kpi-bar">
          <div class="kpi-item">
            <div class="kpi-value">${totalAlertes}</div>
            <div class="kpi-label">Total alertes</div>
          </div>
          <div class="kpi-item kpi-red">
            <div class="kpi-value">${ruptures}</div>
            <div class="kpi-label">Ruptures</div>
          </div>
          <div class="kpi-item kpi-orange">
            <div class="kpi-value">${stockBas}</div>
            <div class="kpi-label">Stock bas</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="text-align:center;width:40px;">#</th>
              <th>Produit</th>
              <th style="text-align:center;">Stock</th>
              <th style="text-align:center;">Seuil</th>
              <th style="text-align:center;">Déficit</th>
              <th style="text-align:right;">Prix Unitaire</th>
              <th style="text-align:center;">Demande</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>

        <div class="footer">
          <span>MAHAMANE MULTI SERVICES - Alertes de stock</span>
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
