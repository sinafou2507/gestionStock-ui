import { Component, inject, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { InventaireService } from '../../../core/services/inventaire.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { TranslateService } from '../../../core/services/translate.service';
import { Inventaire } from '../../../core/models';

@Component({
  selector: 'app-inventaire-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterModule, MatTableModule, MatSortModule, MatPaginatorModule,
    MatButtonModule, MatIconModule, MatCardModule, MatTooltipModule,
    MatFormFieldModule, MatInputModule
  ],
  templateUrl: './inventaire-list.component.html',
  styleUrl: './inventaire-list.component.scss'
})
export class InventaireListComponent implements OnInit, AfterViewInit {
  private inventaireService = inject(InventaireService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  authService = inject(AuthService);
  ts = inject(TranslateService);

  dataSource = new MatTableDataSource<Inventaire>([]);
  displayedColumns = ['reference', 'statut', 'dateDebut', 'utilisateurNom', 'nbLignes', 'nbEcarts', 'actions'];
  loading = true;
  creating = false;
  searchValue = '';

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnInit(): void {
    this.dataSource.filterPredicate = (data: Inventaire, filter: string) => {
      const search = filter.trim().toLowerCase();
      if (!search) return true;
      return data.reference.toLowerCase().includes(search) ||
        (data.utilisateurNom || '').toLowerCase().includes(search) ||
        data.statut.toLowerCase().includes(search);
    };
    this.loadInventaires();
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
  }

  loadInventaires(): void {
    this.loading = true;
    this.inventaireService.getInventaires().subscribe({
      next: (data) => {
        this.dataSource.data = data;
        this.loading = false;
      },
      error: () => {
        this.toastService.error('Erreur lors du chargement des inventaires');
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
  getEnCoursCount(): number {
    return this.dataSource.data.filter(inv => inv.statut === 'en_cours').length;
  }

  getValideCount(): number {
    return this.dataSource.data.filter(inv => inv.statut === 'valide').length;
  }

  createInventaire(): void {
    this.creating = true;
    this.inventaireService.createInventaire({}).subscribe({
      next: (inventaire) => {
        this.toastService.success('Inventaire créé');
        this.creating = false;
        this.router.navigate(['/inventaires', inventaire.id]);
      },
      error: () => {
        this.toastService.error('Erreur lors de la création de l\'inventaire');
        this.creating = false;
      },
    });
  }

  getStatutBadge(statut: string): { label: string; cssClass: string; tooltip: string; icon: string } {
    switch (statut) {
      case 'en_cours':
        return { label: 'En cours', cssClass: 'badge badge-warning', tooltip: 'Inventaire en cours de réalisation', icon: 'pending_actions' };
      case 'valide':
        return { label: 'Validé', cssClass: 'badge badge-success', tooltip: 'Inventaire validé et clôturé', icon: 'check_circle' };
      case 'annule':
        return { label: 'Annulé', cssClass: 'badge badge-danger', tooltip: 'Inventaire annulé', icon: 'cancel' };
      default:
        return { label: statut, cssClass: 'badge badge-grey', tooltip: '', icon: 'help' };
    }
  }

  // --- Print ---
  printList(): void {
    const data = this.dataSource.filteredData;
    const now = new Date();
    const dateStr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timeStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

    const totalInventaires = data.length;
    const enCours = data.filter(inv => inv.statut === 'en_cours').length;
    const valides = data.filter(inv => inv.statut === 'valide').length;

    const getStatutLabel = (s: string) => {
      switch (s) {
        case 'en_cours': return 'En cours';
        case 'valide': return 'Validé';
        case 'annule': return 'Annulé';
        default: return s;
      }
    };

    const getStatutColor = (s: string) => {
      switch (s) {
        case 'en_cours': return { bg: '#fff7ed', color: '#ea580c' };
        case 'valide': return { bg: '#dcfce7', color: '#166534' };
        case 'annule': return { bg: '#fee2e2', color: '#991b1b' };
        default: return { bg: '#f3f4f6', color: '#6b7280' };
      }
    };

    const rows = data.map((inv, i) => {
      const sc = getStatutColor(inv.statut);
      const dateFormatted = inv.dateDebut ? new Date(inv.dateDebut).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-';
      return `
      <tr>
        <td style="text-align:center;color:#6b7280;font-size:12px;">${i + 1}</td>
        <td style="font-family:'Courier New',monospace;font-size:12px;color:#059669;font-weight:600;">${inv.reference}</td>
        <td style="text-align:center;">
          <span style="padding:3px 10px;border-radius:12px;font-size:11px;font-weight:600;background:${sc.bg};color:${sc.color};">
            ${getStatutLabel(inv.statut)}
          </span>
        </td>
        <td style="color:#6b7280;">${dateFormatted}</td>
        <td style="font-weight:600;color:#1a1a2e;">${inv.utilisateurNom || '-'}</td>
        <td style="text-align:center;font-weight:600;">${inv.nbLignes}</td>
        <td style="text-align:center;font-weight:700;color:${inv.nbEcarts > 0 ? '#dc2626' : '#059669'};">${inv.nbEcarts}</td>
      </tr>`;
    }).join('');

    const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Liste des Inventaires - MAHAMANE MULTI SERVICES</title>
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
    .kpi-orange .kpi-value { color: #ea580c; }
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
      <div class="doc-title">Liste des Inventaires</div>
      <div class="doc-date">Imprimé le ${dateStr} à ${timeStr}</div>
    </div>
  </div>

  <div class="kpi-bar">
    <div class="kpi-item">
      <div class="kpi-value">${totalInventaires}</div>
      <div class="kpi-label">Total inventaires</div>
    </div>
    <div class="kpi-item kpi-orange">
      <div class="kpi-value">${enCours}</div>
      <div class="kpi-label">En cours</div>
    </div>
    <div class="kpi-item kpi-green">
      <div class="kpi-value">${valides}</div>
      <div class="kpi-label">Validés</div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th style="text-align:center;width:40px;">#</th>
        <th>Référence</th>
        <th style="text-align:center;">Statut</th>
        <th>Date début</th>
        <th>Utilisateur</th>
        <th style="text-align:center;">Produits</th>
        <th style="text-align:center;">Écarts</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
    </tbody>
  </table>

  <div class="footer">
    <span>MAHAMANE MULTI SERVICES - Liste des inventaires</span>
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
