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
import { DevisService } from '../../../core/services/devis.service';
import { ExportService, ExportColumn } from '../../../core/services/export.service';
import { ToastService } from '../../../core/services/toast.service';
import { TranslateService } from '../../../core/services/translate.service';
import { Devis } from '../../../core/models';
import { FcfaPipe } from '../../../shared/pipes/fcfa.pipe';

@Component({
  selector: 'app-devis-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterModule, MatTableModule, MatSortModule, MatPaginatorModule,
    MatButtonModule, MatIconModule, MatCardModule, MatTooltipModule,
    MatFormFieldModule, MatInputModule, FcfaPipe
  ],
  templateUrl: './devis-list.component.html',
  styleUrl: './devis-list.component.scss'
})
export class DevisListComponent implements OnInit, AfterViewInit {
  private devisService = inject(DevisService);
  private exportService = inject(ExportService);
  private toastService = inject(ToastService);
  ts = inject(TranslateService);

  dataSource = new MatTableDataSource<Devis>([]);
  displayedColumns = ['reference', 'clientNom', 'montantTotal', 'statut', 'dateDevis', 'dateValidite', 'actions'];
  loading = true;
  searchValue = '';

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnInit(): void {
    this.dataSource.filterPredicate = (data: Devis, filter: string) => {
      const search = filter.trim().toLowerCase();
      return data.reference.toLowerCase().includes(search) ||
        (data.clientNom || '').toLowerCase().includes(search) ||
        data.statut.toLowerCase().includes(search);
    };
    this.loadDevis();
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
  }

  loadDevis(): void {
    this.loading = true;
    this.devisService.getDevisList().subscribe({
      next: (data) => {
        this.dataSource.data = data;
        this.loading = false;
      },
      error: () => {
        this.toastService.error('Erreur lors du chargement des devis');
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

  getBrouillonCount(): number {
    return this.dataSource.data.filter(d => d.statut === 'brouillon').length;
  }

  getEnvoyeCount(): number {
    return this.dataSource.data.filter(d => d.statut === 'envoye').length;
  }

  getAccepteCount(): number {
    return this.dataSource.data.filter(d => d.statut === 'accepte').length;
  }

  getMontantTotal(): number {
    return this.dataSource.data.reduce((sum, d) => sum + (d.montantTotal || 0), 0);
  }

  getStatutBadge(statut: string): { label: string; cssClass: string; tooltip: string; icon: string } {
    switch (statut) {
      case 'brouillon':
        return { label: 'Brouillon', cssClass: 'badge badge-grey', tooltip: 'En cours de rédaction — modifiable', icon: 'edit_note' };
      case 'envoye':
        return { label: 'Envoyé', cssClass: 'badge badge-blue', tooltip: 'Devis envoyé au client — en attente de réponse', icon: 'send' };
      case 'accepte':
        return { label: 'Accepté', cssClass: 'badge badge-success', tooltip: 'Accepté par le client — convertible en facture', icon: 'check_circle' };
      case 'refuse':
        return { label: 'Refusé', cssClass: 'badge badge-danger', tooltip: 'Refusé par le client', icon: 'cancel' };
      case 'annule':
        return { label: 'Annulé', cssClass: 'badge badge-danger', tooltip: 'Devis annulé', icon: 'block' };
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
      { key: 'dateDevis', label: 'Date' },
      { key: 'dateValidite', label: 'Validité' },
    ];
    this.exportService.exportToCsv('devis', this.dataSource.filteredData, columns);
    this.toastService.success('Export CSV téléchargé');
  }

  printList(): void {
    const data = this.dataSource.filteredData;
    const now = new Date();
    const dateStr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timeStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const formatFcfa = (n: number) => n.toLocaleString('fr-FR') + ' FCFA';

    const getStatutLabel = (s: string) => {
      switch (s) {
        case 'brouillon': return 'Brouillon';
        case 'envoye': return 'Envoyé';
        case 'accepte': return 'Accepté';
        case 'refuse': return 'Refusé';
        case 'annule': return 'Annulé';
        default: return s;
      }
    };

    const getStatutColor = (s: string) => {
      switch (s) {
        case 'brouillon': return { bg: '#f3f4f6', color: '#6b7280' };
        case 'envoye': return { bg: '#dbeafe', color: '#1e40af' };
        case 'accepte': return { bg: '#dcfce7', color: '#166534' };
        case 'refuse': return { bg: '#fee2e2', color: '#991b1b' };
        case 'annule': return { bg: '#fee2e2', color: '#991b1b' };
        default: return { bg: '#f3f4f6', color: '#6b7280' };
      }
    };

    const rows = data.map((d, i) => {
      const sc = getStatutColor(d.statut);
      const dateFormatted = d.dateDevis ? new Date(d.dateDevis).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '-';
      return `
      <tr>
        <td style="text-align:center;color:#6b7280;font-size:12px;">${i + 1}</td>
        <td style="font-family:'Courier New',monospace;font-size:12px;color:#6366f1;font-weight:600;">${d.reference}</td>
        <td style="font-weight:600;color:#1a1a2e;">${d.clientNom || '-'}</td>
        <td style="text-align:right;font-weight:700;color:#1a1a2e;">${formatFcfa(d.montantTotal || 0)}</td>
        <td style="text-align:center;">
          <span style="padding:3px 10px;border-radius:12px;font-size:11px;font-weight:600;background:${sc.bg};color:${sc.color};">
            ${getStatutLabel(d.statut)}
          </span>
        </td>
        <td style="color:#6b7280;">${dateFormatted}</td>
      </tr>`;
    }).join('');

    const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Liste des Devis - MAHAMANE MULTI SERVICES</title>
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
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    thead th { background: #1a1a2e; color: white; padding: 10px 12px; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.8px; font-weight: 700; }
    thead th:first-child { border-radius: 8px 0 0 0; }
    thead th:last-child { border-radius: 0 8px 0 0; }
    tbody td { padding: 10px 12px; border-bottom: 1px solid #f0f0f0; }
    tbody tr:nth-child(even) { background: #f9fafb; }
    .footer { margin-top: 30px; padding-top: 16px; border-top: 2px solid #e5e7eb; display: flex; justify-content: space-between; font-size: 11px; color: #9ca3af; }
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
      <div class="doc-title">Liste des Devis</div>
      <div class="doc-date">Imprimé le ${dateStr} à ${timeStr}</div>
    </div>
  </div>
  <div class="kpi-bar">
    <div class="kpi-item"><div class="kpi-value">${data.length}</div><div class="kpi-label">Total devis</div></div>
    <div class="kpi-item"><div class="kpi-value">${this.getBrouillonCount()}</div><div class="kpi-label">Brouillons</div></div>
    <div class="kpi-item"><div class="kpi-value">${this.getEnvoyeCount()}</div><div class="kpi-label">Envoyés</div></div>
    <div class="kpi-item"><div class="kpi-value">${this.getAccepteCount()}</div><div class="kpi-label">Acceptés</div></div>
    <div class="kpi-item"><div class="kpi-value">${formatFcfa(this.getMontantTotal())}</div><div class="kpi-label">Montant total</div></div>
  </div>
  <table>
    <thead><tr>
      <th style="text-align:center;width:40px;">#</th><th>Référence</th><th>Client</th><th style="text-align:right;">Montant</th><th style="text-align:center;">Statut</th><th>Date</th>
    </tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <div class="footer">
    <span>MAHAMANE MULTI SERVICES - Liste des devis</span>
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
