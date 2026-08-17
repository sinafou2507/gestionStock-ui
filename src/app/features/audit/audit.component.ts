import { Component, inject, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatChipsModule } from '@angular/material/chips';
import { AuditService } from '../../core/services/audit.service';
import { TranslateService } from '../../core/services/translate.service';
import { ExportService, ExportColumn } from '../../core/services/export.service';
import { ToastService } from '../../core/services/toast.service';
import { AuditLog } from '../../core/models';

@Component({
  selector: 'app-audit',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatTableModule, MatSortModule, MatPaginatorModule,
    MatButtonModule, MatCardModule, MatIconModule, MatFormFieldModule, MatInputModule,
    MatTooltipModule, MatChipsModule
  ],
  templateUrl: './audit.component.html',
  styleUrl: './audit.component.scss'
})
export class AuditComponent implements OnInit, AfterViewInit {
  private auditService = inject(AuditService);
  private exportService = inject(ExportService);
  private toastService = inject(ToastService);
  ts = inject(TranslateService);

  dataSource = new MatTableDataSource<AuditLog>([]);
  displayedColumns = ['dateAction', 'action', 'entite', 'utilisateurNom', 'details'];
  searchValue = '';
  loading = true;

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnInit(): void {
    this.dataSource.filterPredicate = (data: AuditLog, filter: string) => {
      const s = filter.toLowerCase();
      return data.action.toLowerCase().includes(s) ||
        data.entite.toLowerCase().includes(s) ||
        (data.utilisateurNom || '').toLowerCase().includes(s) ||
        JSON.stringify(data.details || '').toLowerCase().includes(s);
    };

    this.auditService.getAuditLogs().subscribe({
      next: (data) => { this.dataSource.data = data; this.loading = false; },
      error: () => this.loading = false,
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
  getTodayCount(): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.dataSource.data.filter(a => {
      const d = new Date(a.dateAction);
      d.setHours(0, 0, 0, 0);
      return d.getTime() === today.getTime();
    }).length;
  }

  getWeekCount(): number {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return this.dataSource.data.filter(a => new Date(a.dateAction) >= weekAgo).length;
  }

  formatAction(action: string): string {
    const map: Record<string, string> = {
      'mouvement_cree': 'Mouvement créé',
      'produit_cree': 'Produit créé',
      'produit_modifie': 'Produit modifié',
      'utilisateur_cree': 'Utilisateur créé',
      'demande_creee': 'Demande créée',
      'demande_validee': 'Demande validée',
      'demande_rejetee': 'Demande rejetée',
      'reception_confirmee': 'Réception confirmée',
    };
    return map[action] || action;
  }

  getActionIcon(action: string): string {
    if (action.includes('mouvement')) return 'swap_horiz';
    if (action.includes('produit')) return 'inventory';
    if (action.includes('utilisateur')) return 'person';
    if (action.includes('demande') || action.includes('reception')) return 'local_shipping';
    return 'history';
  }

  getActionBadgeClass(action: string): string {
    if (action.includes('cree') || action.includes('creee') || action.includes('confirmee')) return 'action-create';
    if (action.includes('modifie') || action.includes('validee')) return 'action-update';
    if (action.includes('rejetee') || action.includes('supprime')) return 'action-delete';
    return 'action-default';
  }

  formatDetails(details: Record<string, any> | null): string {
    if (!details) return '-';
    return Object.entries(details)
      .filter(([_, v]) => v !== null && v !== '')
      .map(([k, v]) => `${k}: ${v}`)
      .join(', ');
  }

  // ─── CSV Export ───
  exportCsv(): void {
    const columns: ExportColumn[] = [
      { key: 'dateAction', label: 'Date' },
      { key: 'action', label: 'Action' },
      { key: 'entite', label: 'Entité' },
      { key: 'entiteId', label: 'ID Entité' },
      { key: 'utilisateurNom', label: 'Utilisateur' },
    ];
    const exportData = this.dataSource.filteredData.map(a => ({
      ...a,
      details: this.formatDetails(a.details),
    }));
    this.exportService.exportToCsv('audit', exportData, [...columns, { key: 'details', label: 'Détails' }]);
    this.toastService.success('Export CSV téléchargé');
  }

  // ─── Print ───
  printList(): void {
    const data = this.dataSource.filteredData;
    const now = new Date();
    const dateStr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timeStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

    const totalEntrees = data.length;
    const todayCount = this.getTodayCount();
    const weekCount = this.getWeekCount();

    const getActionColor = (action: string): { bg: string; color: string } => {
      if (action.includes('cree') || action.includes('creee') || action.includes('confirmee')) {
        return { bg: '#ecfdf5', color: '#059669' };
      }
      if (action.includes('modifie') || action.includes('validee')) {
        return { bg: '#eff6ff', color: '#2563eb' };
      }
      if (action.includes('rejetee') || action.includes('supprime')) {
        return { bg: '#fef2f2', color: '#dc2626' };
      }
      return { bg: '#f3f4f6', color: '#6b7280' };
    };

    const rows = data.map((a, i) => {
      const ac = getActionColor(a.action);
      const d = new Date(a.dateAction);
      const dateFormatted = d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const timeFormatted = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      return `
        <tr>
          <td style="text-align:center;color:#6b7280;font-size:12px;">${i + 1}</td>
          <td>
            <div style="font-weight:500;">${dateFormatted}</div>
            <div style="font-size:11px;color:#9ca3af;">${timeFormatted}</div>
          </td>
          <td>
            <span style="padding:3px 10px;border-radius:12px;font-size:11px;font-weight:600;background:${ac.bg};color:${ac.color};">
              ${this.formatAction(a.action)}
            </span>
          </td>
          <td>
            <span style="font-weight:600;">${a.entite}</span>
            ${a.entiteId ? '<span style="font-size:11px;color:#9ca3af;margin-left:4px;">#' + a.entiteId + '</span>' : ''}
          </td>
          <td>${a.utilisateurNom || '-'}</td>
          <td style="font-size:12px;color:#6b7280;max-width:250px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${this.formatDetails(a.details)}</td>
        </tr>
      `;
    }).join('');

    const html = `
      <!DOCTYPE html>
      <html lang="fr">
      <head>
        <meta charset="UTF-8">
        <title>Journal d'Audit - MAHAMANE MULTI SERVICES</title>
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
          .kpi-blue .kpi-value { color: #2563eb; }
          .kpi-green .kpi-value { color: #059669; }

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
            <div class="doc-title">Journal d'Audit</div>
            <div class="doc-date">Imprimé le ${dateStr} à ${timeStr}</div>
          </div>
        </div>

        <div class="kpi-bar">
          <div class="kpi-item">
            <div class="kpi-value">${totalEntrees}</div>
            <div class="kpi-label">Total entrées</div>
          </div>
          <div class="kpi-item kpi-blue">
            <div class="kpi-value">${todayCount}</div>
            <div class="kpi-label">Aujourd'hui</div>
          </div>
          <div class="kpi-item kpi-green">
            <div class="kpi-value">${weekCount}</div>
            <div class="kpi-label">Cette semaine</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="text-align:center;width:40px;">#</th>
              <th>Date</th>
              <th>Action</th>
              <th>Entité</th>
              <th>Utilisateur</th>
              <th>Détails</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>

        <div class="footer">
          <span>MAHAMANE MULTI SERVICES - Journal d'audit</span>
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
