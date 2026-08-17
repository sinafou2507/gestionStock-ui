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
import { BonCommandeService } from '../../../core/services/bon-commande.service';
import { ExportService, ExportColumn } from '../../../core/services/export.service';
import { ToastService } from '../../../core/services/toast.service';
import { TranslateService } from '../../../core/services/translate.service';
import { BonCommande } from '../../../core/models';
import { FcfaPipe } from '../../../shared/pipes/fcfa.pipe';

@Component({
  selector: 'app-bon-commande-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterModule, MatTableModule, MatSortModule, MatPaginatorModule,
    MatButtonModule, MatIconModule, MatCardModule, MatTooltipModule,
    MatFormFieldModule, MatInputModule, FcfaPipe
  ],
  templateUrl: './bon-commande-list.component.html',
  styleUrl: './bon-commande-list.component.scss'
})
export class BonCommandeListComponent implements OnInit, AfterViewInit {
  private bonCommandeService = inject(BonCommandeService);
  private exportService = inject(ExportService);
  private toastService = inject(ToastService);
  ts = inject(TranslateService);

  dataSource = new MatTableDataSource<BonCommande>([]);
  displayedColumns = ['reference', 'fournisseurNom', 'montantTotal', 'statut', 'dateBonCommande', 'actions'];
  loading = true;
  searchValue = '';

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnInit(): void {
    this.dataSource.filterPredicate = (data: BonCommande, filter: string) => {
      const search = filter.trim().toLowerCase();
      return data.reference.toLowerCase().includes(search) ||
        (data.fournisseurNom || '').toLowerCase().includes(search) ||
        data.statut.toLowerCase().includes(search);
    };
    this.loadBonsCommande();
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
  }

  loadBonsCommande(): void {
    this.loading = true;
    this.bonCommandeService.getBonsCommande().subscribe({
      next: (data) => { this.dataSource.data = data; this.loading = false; },
      error: () => { this.toastService.error('Erreur lors du chargement'); this.loading = false; },
    });
  }

  applyFilter(): void {
    this.dataSource.filter = this.searchValue;
    if (this.dataSource.paginator) this.dataSource.paginator.firstPage();
  }

  getCountByStatut(statut: string): number {
    return this.dataSource.data.filter(b => b.statut === statut).length;
  }

  getMontantTotal(): number {
    return this.dataSource.data.reduce((sum, b) => sum + (b.montantTotal || 0), 0);
  }

  getStatutBadge(statut: string): { label: string; cssClass: string; tooltip: string; icon: string } {
    switch (statut) {
      case 'brouillon': return { label: 'Brouillon', cssClass: 'badge badge-grey', tooltip: 'En cours de rédaction', icon: 'edit_note' };
      case 'validee': return { label: 'Validée', cssClass: 'badge badge-blue', tooltip: 'Validée — prête à envoyer', icon: 'check_circle' };
      case 'envoyee': return { label: 'Envoyée', cssClass: 'badge badge-purple', tooltip: 'Envoyée au fournisseur', icon: 'send' };
      case 'recue_partiel': return { label: 'Reçue partiel.', cssClass: 'badge badge-orange', tooltip: 'Réception partielle — en attente du reste', icon: 'local_shipping' };
      case 'recue': return { label: 'Reçue', cssClass: 'badge badge-success', tooltip: 'Entièrement réceptionnée — stock mis à jour', icon: 'inventory' };
      case 'annulee': return { label: 'Annulée', cssClass: 'badge badge-danger', tooltip: 'Bon de commande annulé', icon: 'cancel' };
      default: return { label: statut, cssClass: 'badge badge-grey', tooltip: '', icon: 'help' };
    }
  }

  exportCsv(): void {
    const columns: ExportColumn[] = [
      { key: 'reference', label: 'Référence' },
      { key: 'fournisseurNom', label: 'Fournisseur' },
      { key: 'montantTotal', label: 'Montant Total' },
      { key: 'statut', label: 'Statut' },
      { key: 'dateBonCommande', label: 'Date' },
    ];
    this.exportService.exportToCsv('bons-commande', this.dataSource.filteredData, columns);
    this.toastService.success('Export CSV téléchargé');
  }

  printList(): void {
    const data = this.dataSource.filteredData;
    const now = new Date();
    const dateStr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timeStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const formatFcfa = (n: number) => n.toLocaleString('fr-FR') + ' FCFA';

    const getStatutLabel = (s: string) => this.getStatutBadge(s).label;
    const getStatutColor = (s: string) => {
      switch (s) {
        case 'brouillon': return { bg: '#f3f4f6', color: '#6b7280' };
        case 'validee': return { bg: '#dbeafe', color: '#1e40af' };
        case 'envoyee': return { bg: '#f3e8ff', color: '#7c3aed' };
        case 'recue_partiel': return { bg: '#fff7ed', color: '#ea580c' };
        case 'recue': return { bg: '#dcfce7', color: '#166534' };
        case 'annulee': return { bg: '#fee2e2', color: '#991b1b' };
        default: return { bg: '#f3f4f6', color: '#6b7280' };
      }
    };

    const rows = data.map((b, i) => {
      const sc = getStatutColor(b.statut);
      const d = b.dateBonCommande ? new Date(b.dateBonCommande).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '-';
      return `<tr>
        <td style="text-align:center;color:#6b7280;font-size:12px;">${i + 1}</td>
        <td style="font-family:'Courier New',monospace;font-size:12px;color:#6366f1;font-weight:600;">${b.reference}</td>
        <td style="font-weight:600;color:#1a1a2e;">${b.fournisseurNom || '-'}</td>
        <td style="text-align:right;font-weight:700;color:#1a1a2e;">${formatFcfa(b.montantTotal || 0)}</td>
        <td style="text-align:center;"><span style="padding:3px 10px;border-radius:12px;font-size:11px;font-weight:600;background:${sc.bg};color:${sc.color};">${getStatutLabel(b.statut)}</span></td>
        <td style="color:#6b7280;">${d}</td>
      </tr>`;
    }).join('');

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Bons de Commande</title>
    <style>* { margin: 0; padding: 0; box-sizing: border-box; } body { font-family: 'Segoe UI', sans-serif; color: #333; padding: 30px; }
    .header { display: flex; justify-content: space-between; border-bottom: 3px solid #1a1a2e; padding-bottom: 20px; margin-bottom: 24px; }
    .logo-section { display: flex; align-items: center; gap: 16px; } .logo-section img { height: 60px; }
    .company-name { font-size: 22px; font-weight: 800; color: #1a1a2e; } .company-subtitle { font-size: 12px; color: #6b7280; }
    .doc-info { text-align: right; } .doc-title { font-size: 18px; font-weight: 700; color: #1a1a2e; } .doc-date { font-size: 12px; color: #6b7280; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    thead th { background: #1a1a2e; color: white; padding: 10px 12px; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.8px; font-weight: 700; }
    thead th:first-child { border-radius: 8px 0 0 0; } thead th:last-child { border-radius: 0 8px 0 0; }
    tbody td { padding: 10px 12px; border-bottom: 1px solid #f0f0f0; } tbody tr:nth-child(even) { background: #f9fafb; }
    .footer { margin-top: 30px; padding-top: 16px; border-top: 2px solid #e5e7eb; display: flex; justify-content: space-between; font-size: 11px; color: #9ca3af; }
    </style></head><body>
    <div class="header"><div class="logo-section"><img src="${window.location.origin}/assets/images/logo.jpeg" alt="Logo" onerror="this.style.display='none'">
    <div><div class="company-name">MAHAMANE MULTI SERVICES</div><div class="company-subtitle">Gestion de Stock</div></div></div>
    <div class="doc-info"><div class="doc-title">Liste des Bons de Commande</div><div class="doc-date">Imprimé le ${dateStr} à ${timeStr}</div></div></div>
    <table><thead><tr><th style="text-align:center;width:40px;">#</th><th>Référence</th><th>Fournisseur</th><th style="text-align:right;">Montant</th><th style="text-align:center;">Statut</th><th>Date</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="footer"><span>MAHAMANE MULTI SERVICES</span><span>Page 1 | ${dateStr}</span></div></body></html>`;

    const w = window.open('', '_blank');
    if (w) { w.document.write(html); w.document.close(); setTimeout(() => w.print(), 300); }
  }
}
