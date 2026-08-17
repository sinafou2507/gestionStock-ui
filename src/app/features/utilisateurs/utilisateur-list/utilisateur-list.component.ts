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
import { UtilisateurService } from '../../../core/services/utilisateur.service';
import { TranslateService } from '../../../core/services/translate.service';
import { ToastService } from '../../../core/services/toast.service';
import { AuthService } from '../../../core/services/auth.service';
import { Utilisateur } from '../../../core/models';
import { UtilisateurFormDialogComponent } from '../utilisateur-form-dialog/utilisateur-form-dialog.component';
import { PasswordDialogComponent } from '../password-dialog/password-dialog.component';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-utilisateur-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatTableModule, MatSortModule, MatPaginatorModule,
    MatButtonModule, MatIconModule, MatCardModule, MatDialogModule, MatTooltipModule,
    MatFormFieldModule, MatInputModule
  ],
  templateUrl: './utilisateur-list.component.html',
  styleUrl: './utilisateur-list.component.scss'
})
export class UtilisateurListComponent implements OnInit, AfterViewInit {
  private utilisateurService = inject(UtilisateurService);
  private dialog = inject(MatDialog);
  private toastService = inject(ToastService);
  authService = inject(AuthService);
  ts = inject(TranslateService);

  dataSource = new MatTableDataSource<Utilisateur>([]);
  displayedColumns = ['avatar', 'nom', 'email', 'role', 'statut', 'date', 'actions'];
  searchValue = '';

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnInit(): void {
    this.dataSource.filterPredicate = (data: Utilisateur, filter: string) => {
      const search = filter.trim().toLowerCase();
      return data.nom.toLowerCase().includes(search) ||
        data.email.toLowerCase().includes(search) ||
        data.role.toLowerCase().includes(search);
    };
    this.loadUtilisateurs();
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
  }

  loadUtilisateurs(): void {
    this.utilisateurService.getUtilisateurs().subscribe({
      next: (data) => this.dataSource.data = data,
      error: () => this.toastService.error('Erreur lors du chargement'),
    });
  }

  applyFilter(): void {
    this.dataSource.filter = this.searchValue;
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  // ─── KPI helpers ───
  getGerantCount(): number {
    return this.dataSource.data.filter(u => u.role === 'gerant').length;
  }

  getEmployeCount(): number {
    return this.dataSource.data.filter(u => u.role === 'employe').length;
  }

  getInactifCount(): number {
    return this.dataSource.data.filter(u => !u.actif).length;
  }

  // ─── Dialogs ───
  openCreateDialog(): void {
    const dialogRef = this.dialog.open(UtilisateurFormDialogComponent, { width: '500px' });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadUtilisateurs();
    });
  }

  toggleStatus(user: Utilisateur): void {
    const action = user.actif ? 'désactiver' : 'activer';
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '440px',
      data: {
        title: `${user.actif ? 'Désactiver' : 'Activer'} l'utilisateur`,
        message: `Voulez-vous ${action} l'utilisateur "${user.nom}" ?`,
        icon: user.actif ? 'toggle_off' : 'toggle_on',
        color: 'primary',
        confirmText: user.actif ? 'Désactiver' : 'Activer',
        cancelText: 'Annuler'
      } as ConfirmDialogData
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.utilisateurService.toggleStatus(user.id).subscribe({
          next: (res) => {
            this.toastService.success(res.message);
            this.loadUtilisateurs();
          },
          error: (err) => this.toastService.error(err.error?.message || 'Erreur'),
        });
      }
    });
  }

  deleteUser(user: Utilisateur): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '440px',
      data: {
        title: 'Confirmer la suppression',
        message: `Voulez-vous vraiment supprimer "${user.nom}" ? Cette action est irréversible.`,
        icon: 'delete_forever',
        color: 'warn',
        confirmText: 'Supprimer',
        cancelText: 'Annuler'
      } as ConfirmDialogData
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.utilisateurService.deleteUtilisateur(user.id).subscribe({
          next: (res) => {
            this.toastService.success(res.message);
            this.loadUtilisateurs();
          },
          error: (err) => this.toastService.error(err.error?.message || 'Erreur'),
        });
      }
    });
  }

  openPasswordDialog(user: Utilisateur): void {
    const dialogRef = this.dialog.open(PasswordDialogComponent, {
      width: '400px',
      data: { utilisateur: user }
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.toastService.success('Mot de passe modifié avec succès');
    });
  }

  getInitials(nom: string): string {
    return nom.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }

  isSelf(user: Utilisateur): boolean {
    return user.id === this.authService.currentUser()?.id;
  }

  // ─── Print ───
  printList(): void {
    const data = this.dataSource.filteredData;
    const now = new Date();
    const dateStr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timeStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

    const totalUtilisateurs = data.length;
    const gerants = data.filter(u => u.role === 'gerant').length;
    const employes = data.filter(u => u.role === 'employe').length;
    const inactifs = data.filter(u => !u.actif).length;

    const rows = data.map((u, i) => `
      <tr>
        <td style="text-align:center;color:#6b7280;font-size:12px;">${i + 1}</td>
        <td style="font-weight:600;color:#1a1a2e;">${u.nom}</td>
        <td style="color:#6b7280;">${u.email}</td>
        <td style="text-align:center;">
          <span style="padding:3px 10px;border-radius:12px;font-size:11px;font-weight:600;
            background:${u.role === 'gerant' ? '#f5f3ff' : '#ecfdf5'};
            color:${u.role === 'gerant' ? '#7c3aed' : '#059669'};">
            ${u.role === 'gerant' ? 'Gérant' : 'Employé'}
          </span>
        </td>
        <td style="text-align:center;">
          <span style="padding:3px 10px;border-radius:12px;font-size:11px;font-weight:600;
            background:${u.actif ? '#ecfdf5' : '#fef2f2'};
            color:${u.actif ? '#059669' : '#dc2626'};">
            ${u.actif ? 'Actif' : 'Inactif'}
          </span>
        </td>
        <td style="font-size:12px;color:#6b7280;">${new Date(u.dateCreation).toLocaleDateString('fr-FR')}</td>
      </tr>
    `).join('');

    const html = `
      <!DOCTYPE html>
      <html lang="fr">
      <head>
        <meta charset="UTF-8">
        <title>Liste des Utilisateurs - MAHAMANE MULTI SERVICES</title>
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
          .kpi-purple .kpi-value { color: #7c3aed; }
          .kpi-blue .kpi-value { color: #6366f1; }
          .kpi-green .kpi-value { color: #059669; }
          .kpi-red .kpi-value { color: #dc2626; }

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
            <div class="doc-title">Liste des Utilisateurs</div>
            <div class="doc-date">Imprimé le ${dateStr} à ${timeStr}</div>
          </div>
        </div>

        <div class="kpi-bar">
          <div class="kpi-item kpi-purple">
            <div class="kpi-value">${totalUtilisateurs}</div>
            <div class="kpi-label">Total utilisateurs</div>
          </div>
          <div class="kpi-item kpi-blue">
            <div class="kpi-value">${gerants}</div>
            <div class="kpi-label">Gérants</div>
          </div>
          <div class="kpi-item kpi-green">
            <div class="kpi-value">${employes}</div>
            <div class="kpi-label">Employés</div>
          </div>
          <div class="kpi-item kpi-red">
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
              <th style="text-align:center;">Rôle</th>
              <th style="text-align:center;">Statut</th>
              <th>Créé le</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>

        <div class="footer">
          <span>MAHAMANE MULTI SERVICES - Liste des utilisateurs</span>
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
