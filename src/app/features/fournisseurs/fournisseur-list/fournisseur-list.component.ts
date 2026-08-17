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
import { FournisseurService } from '../../../core/services/fournisseur.service';
import { ExportService, ExportColumn } from '../../../core/services/export.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { TranslateService } from '../../../core/services/translate.service';
import { Fournisseur } from '../../../core/models';
import { FournisseurFormDialogComponent } from '../fournisseur-form-dialog/fournisseur-form-dialog.component';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-fournisseur-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatTableModule, MatSortModule, MatPaginatorModule,
    MatButtonModule, MatIconModule, MatCardModule, MatDialogModule, MatTooltipModule,
    MatFormFieldModule, MatInputModule
  ],
  templateUrl: './fournisseur-list.component.html',
  styleUrl: './fournisseur-list.component.scss'
})
export class FournisseurListComponent implements OnInit, AfterViewInit {
  private fournisseurService = inject(FournisseurService);
  private exportService = inject(ExportService);
  private dialog = inject(MatDialog);
  private toastService = inject(ToastService);
  authService = inject(AuthService);
  ts = inject(TranslateService);

  dataSource = new MatTableDataSource<Fournisseur>([]);
  displayedColumns = ['nom', 'email', 'telephone', 'ville', 'actif', 'nbProduits', 'actions'];
  loading = true;
  searchValue = '';

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnInit(): void {
    this.dataSource.filterPredicate = (data: Fournisseur, filter: string) => {
      const search = filter.trim().toLowerCase();
      return data.nom.toLowerCase().includes(search) ||
        (data.email || '').toLowerCase().includes(search) ||
        (data.telephone || '').toLowerCase().includes(search) ||
        (data.ville || '').toLowerCase().includes(search);
    };
    this.loadFournisseurs();
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
  }

  loadFournisseurs(): void {
    this.loading = true;
    this.fournisseurService.getFournisseurs().subscribe({
      next: (data) => {
        this.dataSource.data = data;
        this.loading = false;
      },
      error: () => {
        this.toastService.error('Erreur lors du chargement des fournisseurs');
        this.loading = false;
      },
    });
  }

  // ─── KPI helpers ───
  getActifsCount(): number {
    return this.dataSource.data.filter(f => f.actif).length;
  }

  getInactifsCount(): number {
    return this.dataSource.data.filter(f => !f.actif).length;
  }

  applyFilter(): void {
    this.dataSource.filter = this.searchValue;
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  // ─── Dialogs ───
  openCreateDialog(): void {
    const dialogRef = this.dialog.open(FournisseurFormDialogComponent, {
      width: '600px',
      data: {},
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadFournisseurs();
    });
  }

  openEditDialog(fournisseur: Fournisseur): void {
    const dialogRef = this.dialog.open(FournisseurFormDialogComponent, {
      width: '600px',
      data: { fournisseur },
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadFournisseurs();
    });
  }

  deleteFournisseur(fournisseur: Fournisseur): void {
    this.dialog.open(ConfirmDialogComponent, {
      width: '440px',
      data: {
        title: 'Confirmer la suppression',
        message: `Supprimer le fournisseur "${fournisseur.nom}" ?`,
        icon: 'delete_forever',
        color: 'warn',
        confirmText: 'Supprimer',
        cancelText: 'Annuler'
      } as ConfirmDialogData
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.fournisseurService.deleteFournisseur(fournisseur.id).subscribe({
        next: () => {
          this.toastService.success('Fournisseur supprimé');
          this.loadFournisseurs();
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
      { key: 'email', label: 'Email' },
      { key: 'telephone', label: 'Téléphone' },
      { key: 'ville', label: 'Ville' },
      { key: 'pays', label: 'Pays' },
      { key: 'actif', label: 'Actif', transform: (v) => v ? 'Oui' : 'Non' },
      { key: 'nbProduits', label: 'Nombre de Produits' },
    ];
    this.exportService.exportToCsv('fournisseurs', this.dataSource.filteredData, columns);
    this.toastService.success('Export CSV téléchargé');
  }

  // ─── Print ───
  printList(): void {
    const data = this.dataSource.filteredData;
    const now = new Date();
    const dateStr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timeStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

    const totalFournisseurs = data.length;
    const actifs = data.filter(f => f.actif).length;
    const inactifs = data.filter(f => !f.actif).length;

    const rows = data.map((f, i) => `
      <tr>
        <td style="text-align:center;color:#6b7280;font-size:12px;">${i + 1}</td>
        <td style="font-weight:600;color:#1a1a2e;">${f.nom}</td>
        <td>${f.email || '-'}</td>
        <td>${f.telephone || '-'}</td>
        <td>${f.ville || '-'}</td>
        <td style="text-align:center;">
          <span style="padding:3px 10px;border-radius:12px;font-size:11px;font-weight:600;
            background:${f.actif ? '#ecfdf5' : '#f3f4f6'};
            color:${f.actif ? '#059669' : '#6b7280'};">
            ${f.actif ? 'Actif' : 'Inactif'}
          </span>
        </td>
        <td style="text-align:center;font-weight:600;">${f.nbProduits}</td>
      </tr>
    `).join('');

    const html = `
      <!DOCTYPE html>
      <html lang="fr">
      <head>
        <meta charset="UTF-8">
        <title>Liste des Fournisseurs - MAHAMANE MULTI SERVICES</title>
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
          .kpi-grey .kpi-value { color: #6b7280; }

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
            <div class="doc-title">Liste des Fournisseurs</div>
            <div class="doc-date">Imprimé le ${dateStr} à ${timeStr}</div>
          </div>
        </div>

        <div class="kpi-bar">
          <div class="kpi-item">
            <div class="kpi-value">${totalFournisseurs}</div>
            <div class="kpi-label">Total fournisseurs</div>
          </div>
          <div class="kpi-item kpi-green">
            <div class="kpi-value">${actifs}</div>
            <div class="kpi-label">Actifs</div>
          </div>
          <div class="kpi-item kpi-grey">
            <div class="kpi-value">${inactifs}</div>
            <div class="kpi-label">Inactifs</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="text-align:center;width:40px;">#</th>
              <th>Nom</th>
              <th>Email</th>
              <th>Téléphone</th>
              <th>Ville</th>
              <th style="text-align:center;">Statut</th>
              <th style="text-align:center;">Produits</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>

        <div class="footer">
          <span>MAHAMANE MULTI SERVICES - Liste des fournisseurs</span>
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
