import { Component, inject, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FactureService } from '../../../core/services/facture.service';
import { ExportService, ExportColumn } from '../../../core/services/export.service';
import { ToastService } from '../../../core/services/toast.service';
import { TranslateService } from '../../../core/services/translate.service';
import { Facture } from '../../../core/models';
import { FcfaPipe } from '../../../shared/pipes/fcfa.pipe';

@Component({
  selector: 'app-facture-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterModule, MatTableModule, MatSortModule, MatPaginatorModule,
    MatButtonModule, MatIconModule, MatCardModule, MatTooltipModule,
    MatFormFieldModule, MatInputModule, FcfaPipe
  ],
  templateUrl: './facture-list.component.html',
  styleUrl: './facture-list.component.scss'
})
export class FactureListComponent implements OnInit, AfterViewInit {
  private factureService = inject(FactureService);
  private exportService = inject(ExportService);
  private toastService = inject(ToastService);
  ts = inject(TranslateService);

  dataSource = new MatTableDataSource<Facture>([]);
  displayedColumns = ['reference', 'clientNom', 'montantTotal', 'statut', 'dateFacture', 'actions'];
  loading = true;
  searchValue = '';

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnInit(): void {
    this.dataSource.filterPredicate = (data: Facture, filter: string) => {
      const search = filter.trim().toLowerCase();
      return data.reference.toLowerCase().includes(search) ||
        (data.clientNom || '').toLowerCase().includes(search) ||
        data.statut.toLowerCase().includes(search);
    };
    this.loadFactures();
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
  }

  loadFactures(): void {
    this.loading = true;
    this.factureService.getFactures().subscribe({
      next: (data) => {
        this.dataSource.data = data;
        this.loading = false;
      },
      error: () => {
        this.toastService.error('Erreur lors du chargement des factures');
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

  // --- KPI helpers ---
  getBrouillonCount(): number {
    return this.dataSource.data.filter(f => f.statut === 'brouillon').length;
  }

  getValideeCount(): number {
    return this.dataSource.data.filter(f => f.statut === 'validee').length;
  }

  getPayeeCount(): number {
    return this.dataSource.data.filter(f => f.statut === 'payee').length;
  }

  getMontantTotal(): number {
    return this.dataSource.data.reduce((sum, f) => sum + (f.montantTotal || 0), 0);
  }

  getStatutBadge(statut: string): { label: string; cssClass: string; tooltip: string; icon: string } {
    switch (statut) {
      case 'brouillon':
        return { label: 'Brouillon', cssClass: 'badge badge-grey', tooltip: 'En cours de rédaction - modifiable - aucun impact sur le stock', icon: 'edit_note' };
      case 'validee':
        return { label: 'Validée', cssClass: 'badge badge-blue', tooltip: 'Validée - le stock a été déduit pour chaque ligne', icon: 'check_circle' };
      case 'partielle':
        return { label: 'Partielle', cssClass: 'badge badge-orange', tooltip: 'Paiement partiel enregistré — en attente du solde', icon: 'hourglass_bottom' };
      case 'payee':
        return { label: 'Payée', cssClass: 'badge badge-success', tooltip: 'Paiement reçu et confirmé', icon: 'paid' };
      case 'annulee':
        return { label: 'Annulée', cssClass: 'badge badge-danger', tooltip: 'Annulée - le stock a été restauré si nécessaire', icon: 'cancel' };
      default:
        return { label: statut, cssClass: 'badge badge-grey', tooltip: '', icon: 'help' };
    }
  }

  exportCsv(): void {
    const columns: ExportColumn[] = [
      { key: 'reference', label: 'Référence' },
      { key: 'clientNom', label: 'Client' },
      { key: 'montantTotal', label: 'Montant Total' },
      { key: 'statut', label: 'Statut' },
      { key: 'dateFacture', label: 'Date' },
    ];
    this.exportService.exportToCsv('factures', this.dataSource.filteredData, columns);
    this.toastService.success('Export CSV téléchargé');
  }

  // --- Print ---
  printList(): void {
    const data = this.dataSource.filteredData;
    const now = new Date();
    const dateStr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timeStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const formatFcfa = (n: number) => n.toLocaleString('fr-FR') + ' FCFA';

    const totalFactures = data.length;
    const brouillons = data.filter(f => f.statut === 'brouillon').length;
    const validees = data.filter(f => f.statut === 'validee').length;
    const payees = data.filter(f => f.statut === 'payee').length;
    const montantTotal = data.reduce((s, f) => s + (f.montantTotal || 0), 0);

    const getStatutLabel = (s: string) => {
      switch (s) {
        case 'brouillon': return 'Brouillon';
        case 'validee': return 'Validée';
        case 'partielle': return 'Partielle';
        case 'payee': return 'Payée';
        case 'annulee': return 'Annulée';
        default: return s;
      }
    };

    const getStatutColor = (s: string) => {
      switch (s) {
        case 'brouillon': return { bg: '#f3f4f6', color: '#6b7280' };
        case 'validee': return { bg: '#dbeafe', color: '#1e40af' };
        case 'partielle': return { bg: '#fff7ed', color: '#ea580c' };
        case 'payee': return { bg: '#dcfce7', color: '#166534' };
        case 'annulee': return { bg: '#fee2e2', color: '#991b1b' };
        default: return { bg: '#f3f4f6', color: '#6b7280' };
      }
    };

    const rows = data.map((f, i) => {
      const sc = getStatutColor(f.statut);
      const dateFormatted = f.dateFacture ? new Date(f.dateFacture).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '-';
      return `
      <tr>
        <td style="text-align:center;color:#6b7280;font-size:12px;">${i + 1}</td>
        <td style="font-family:'Courier New',monospace;font-size:12px;color:#6366f1;font-weight:600;">${f.reference}</td>
        <td style="font-weight:600;color:#1a1a2e;">${f.clientNom || '-'}</td>
        <td style="text-align:right;font-weight:700;color:#1a1a2e;">${formatFcfa(f.montantTotal || 0)}</td>
        <td style="text-align:center;">
          <span style="padding:3px 10px;border-radius:12px;font-size:11px;font-weight:600;background:${sc.bg};color:${sc.color};">
            ${getStatutLabel(f.statut)}
          </span>
        </td>
        <td style="color:#6b7280;">${dateFormatted}</td>
      </tr>`;
    }).join('');

    const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Liste des Factures - MAHAMANE MULTI SERVICES</title>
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
    .kpi-grey .kpi-value { color: #6b7280; }
    .kpi-blue .kpi-value { color: #1e40af; }
    .kpi-green .kpi-value { color: #059669; }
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
      <div class="doc-title">Liste des Factures</div>
      <div class="doc-date">Imprimé le ${dateStr} à ${timeStr}</div>
    </div>
  </div>

  <div class="kpi-bar">
    <div class="kpi-item">
      <div class="kpi-value">${totalFactures}</div>
      <div class="kpi-label">Total factures</div>
    </div>
    <div class="kpi-item kpi-grey">
      <div class="kpi-value">${brouillons}</div>
      <div class="kpi-label">Brouillons</div>
    </div>
    <div class="kpi-item kpi-blue">
      <div class="kpi-value">${validees}</div>
      <div class="kpi-label">Validées</div>
    </div>
    <div class="kpi-item kpi-green">
      <div class="kpi-value">${payees}</div>
      <div class="kpi-label">Payées</div>
    </div>
    <div class="kpi-item kpi-purple">
      <div class="kpi-value">${formatFcfa(montantTotal)}</div>
      <div class="kpi-label">Montant total</div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th style="text-align:center;width:40px;">#</th>
        <th>Référence</th>
        <th>Client</th>
        <th style="text-align:right;">Montant</th>
        <th style="text-align:center;">Statut</th>
        <th>Date</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
    </tbody>
  </table>

  <div class="footer">
    <span>MAHAMANE MULTI SERVICES - Liste des factures</span>
    <span>Page 1 | ${dateStr}</span>
  </div>
</body>
</html>`;

    const w = window.open('', '_blank');
    if (w) {
      w.document.write(html);
      w.document.close();
      setTimeout(() => w.print(), 300);
    }
  }
}
