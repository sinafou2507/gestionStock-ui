import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { DevisService } from '../../../core/services/devis.service';
import { ToastService } from '../../../core/services/toast.service';
import { Devis } from '../../../core/models';
import { FcfaPipe } from '../../../shared/pipes/fcfa.pipe';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-devis-detail',
  standalone: true,
  imports: [
    CommonModule, RouterModule, MatButtonModule, MatIconModule,
    MatCardModule, MatTableModule, MatTooltipModule, FcfaPipe
  ],
  templateUrl: './devis-detail.component.html',
  styleUrl: './devis-detail.component.scss'
})
export class DevisDetailComponent implements OnInit {
  private devisService = inject(DevisService);
  private toastService = inject(ToastService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  devis: Devis | null = null;
  loading = true;
  actionLoading = false;
  displayedColumns = ['index', 'produit', 'quantite', 'prixUnitaire', 'montantLigne'];

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadDevis(+id);
    }
  }

  loadDevis(id: number): void {
    this.loading = true;
    this.devisService.getDevis(id).subscribe({
      next: (data) => {
        this.devis = data;
        this.loading = false;
      },
      error: () => {
        this.toastService.error('Erreur lors du chargement du devis');
        this.loading = false;
        this.router.navigate(['/devis']);
      },
    });
  }

  getTotalQuantite(): number {
    return this.devis?.lignes?.reduce((s, l) => s + l.quantite, 0) || 0;
  }

  getStatutClass(statut: string): string {
    switch (statut) {
      case 'brouillon': return 'statut-brouillon';
      case 'envoye': return 'statut-envoye';
      case 'accepte': return 'statut-accepte';
      case 'refuse': return 'statut-refuse';
      case 'annule': return 'statut-annule';
      default: return 'statut-brouillon';
    }
  }

  getStatutIcon(statut: string): string {
    switch (statut) {
      case 'brouillon': return 'edit_note';
      case 'envoye': return 'send';
      case 'accepte': return 'check_circle';
      case 'refuse': return 'cancel';
      case 'annule': return 'block';
      default: return 'help';
    }
  }

  getStatutLabel(statut: string): string {
    switch (statut) {
      case 'brouillon': return 'Brouillon';
      case 'envoye': return 'Envoyé';
      case 'accepte': return 'Accepté';
      case 'refuse': return 'Refusé';
      case 'annule': return 'Annulé';
      default: return statut;
    }
  }

  getStatutTooltip(statut: string): string {
    switch (statut) {
      case 'brouillon': return 'En cours de rédaction — modifiable';
      case 'envoye': return 'Envoyé au client — en attente de réponse';
      case 'accepte': return 'Accepté par le client — convertible en facture';
      case 'refuse': return 'Refusé par le client';
      case 'annule': return 'Devis annulé';
      default: return '';
    }
  }

  envoyer(): void {
    if (!this.devis) return;
    const hasEmail = !!this.devis.clientEmail;
    const message = hasEmail
      ? `Marquer ce devis comme envoyé au client ? Un email sera envoyé à ${this.devis.clientEmail}. Il ne sera plus modifiable.`
      : 'Marquer ce devis comme envoyé au client ? Aucun email ne sera envoyé (pas d\'adresse email client). Il ne sera plus modifiable.';

    this.dialog.open(ConfirmDialogComponent, {
      width: '440px',
      data: {
        title: 'Envoyer le devis',
        message,
        icon: 'send',
        color: 'primary',
        confirmText: 'Envoyer',
        cancelText: 'Annuler'
      } as ConfirmDialogData
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.actionLoading = true;
      this.devisService.envoyerDevis(this.devis!.id).subscribe({
        next: (result: any) => {
          if (result.emailSent) {
            this.toastService.success('Devis envoyé — email transmis au client');
          } else if (result.emailReason) {
            this.toastService.success(`Devis envoyé — Email non envoyé : ${result.emailReason}`);
          } else {
            this.toastService.success('Devis envoyé');
          }
          this.loadDevis(this.devis!.id);
          this.actionLoading = false;
        },
        error: () => {
          this.toastService.error('Erreur lors de l\'envoi');
          this.actionLoading = false;
        },
      });
    });
  }

  accepter(): void {
    if (!this.devis) return;
    this.dialog.open(ConfirmDialogComponent, {
      width: '440px',
      data: {
        title: 'Accepter le devis',
        message: 'Marquer ce devis comme accepté par le client ? Vous pourrez ensuite le convertir en facture.',
        icon: 'check_circle',
        color: 'success',
        confirmText: 'Accepter',
        cancelText: 'Annuler'
      } as ConfirmDialogData
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.actionLoading = true;
      this.devisService.accepterDevis(this.devis!.id).subscribe({
        next: () => {
          this.toastService.success('Devis accepté');
          this.loadDevis(this.devis!.id);
          this.actionLoading = false;
        },
        error: () => {
          this.toastService.error('Erreur lors de l\'acceptation');
          this.actionLoading = false;
        },
      });
    });
  }

  refuser(): void {
    if (!this.devis) return;
    this.dialog.open(ConfirmDialogComponent, {
      width: '440px',
      data: {
        title: 'Refuser le devis',
        message: 'Marquer ce devis comme refusé par le client ?',
        icon: 'cancel',
        color: 'warn',
        confirmText: 'Refuser',
        cancelText: 'Retour'
      } as ConfirmDialogData
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.actionLoading = true;
      this.devisService.refuserDevis(this.devis!.id).subscribe({
        next: () => {
          this.toastService.success('Devis refusé');
          this.loadDevis(this.devis!.id);
          this.actionLoading = false;
        },
        error: () => {
          this.toastService.error('Erreur lors du refus');
          this.actionLoading = false;
        },
      });
    });
  }

  annuler(): void {
    if (!this.devis) return;
    this.dialog.open(ConfirmDialogComponent, {
      width: '440px',
      data: {
        title: 'Annuler le devis',
        message: 'Annuler ce devis ? Cette action est irréversible.',
        icon: 'block',
        color: 'warn',
        confirmText: 'Annuler le devis',
        cancelText: 'Retour'
      } as ConfirmDialogData
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.actionLoading = true;
      this.devisService.annulerDevis(this.devis!.id).subscribe({
        next: () => {
          this.toastService.success('Devis annulé');
          this.loadDevis(this.devis!.id);
          this.actionLoading = false;
        },
        error: () => {
          this.toastService.error('Erreur lors de l\'annulation');
          this.actionLoading = false;
        },
      });
    });
  }

  convertirEnFacture(): void {
    if (!this.devis) return;
    this.dialog.open(ConfirmDialogComponent, {
      width: '440px',
      data: {
        title: 'Convertir en facture',
        message: 'Convertir ce devis en facture ? Une nouvelle facture sera créée avec les mêmes lignes.',
        icon: 'receipt_long',
        color: 'success',
        confirmText: 'Convertir',
        cancelText: 'Annuler'
      } as ConfirmDialogData
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.actionLoading = true;
      this.devisService.convertirEnFacture(this.devis!.id).subscribe({
        next: (result) => {
          this.toastService.success(result.message || 'Devis converti en facture');
          this.loadDevis(this.devis!.id);
          this.actionLoading = false;
        },
        error: () => {
          this.toastService.error('Erreur lors de la conversion');
          this.actionLoading = false;
        },
      });
    });
  }

  printDevis(): void {
    if (!this.devis) return;
    const d = this.devis;
    const now = new Date();
    const dateStr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timeStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const devisDate = new Date(d.dateDevis).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
    const formatFcfa = (n: number) => n.toLocaleString('fr-FR') + ' FCFA';

    const lignes = d.lignes || [];
    const totalQty = lignes.reduce((s, l) => s + l.quantite, 0);

    const rows = lignes.map((l, i) => `
      <tr>
        <td style="text-align:center;color:#6b7280;font-size:12px;padding:12px 10px;">${i + 1}</td>
        <td style="padding:12px 10px;font-weight:600;color:#1a1a2e;">${l.produitNom}</td>
        <td style="text-align:center;padding:12px 10px;font-weight:700;">${l.quantite}</td>
        <td style="text-align:right;padding:12px 10px;">${formatFcfa(l.prixUnitaire)}</td>
        <td style="text-align:right;padding:12px 10px;font-weight:700;color:#1a1a2e;">${formatFcfa(l.montantLigne)}</td>
      </tr>
    `).join('');

    const statutLabel = this.getStatutLabel(d.statut);
    const statutColor = d.statut === 'accepte' ? '#059669' : d.statut === 'envoye' ? '#2563eb' : d.statut === 'refuse' || d.statut === 'annule' ? '#dc2626' : '#6b7280';
    const statutBg = d.statut === 'accepte' ? '#ecfdf5' : d.statut === 'envoye' ? '#eff6ff' : d.statut === 'refuse' || d.statut === 'annule' ? '#fef2f2' : '#f3f4f6';

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Devis ${d.reference}</title>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; padding: 0; background: white; }
      .page { max-width: 800px; margin: 0 auto; padding: 40px; }
      .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; }
      .company { display: flex; align-items: center; gap: 16px; }
      .company img { height: 65px; }
      .company-name { font-size: 24px; font-weight: 800; color: #1a1a2e; }
      .company-sub { font-size: 12px; color: #6b7280; margin-top: 2px; }
      .invoice-title { text-align: right; }
      .invoice-label { font-size: 28px; font-weight: 800; color: #1a1a2e; letter-spacing: 2px; text-transform: uppercase; }
      .invoice-ref { font-size: 16px; font-weight: 700; color: #6366f1; margin-top: 4px; }
      .invoice-statut { display: inline-block; padding: 4px 16px; border-radius: 20px; font-size: 12px; font-weight: 700; margin-top: 8px; background: ${statutBg}; color: ${statutColor}; }
      .separator { height: 3px; background: linear-gradient(90deg, #1a1a2e, #6366f1); border-radius: 2px; margin-bottom: 32px; }
      .info-grid { display: flex; justify-content: space-between; margin-bottom: 32px; gap: 40px; }
      .info-block { flex: 1; }
      .info-block-title { font-size: 10px; text-transform: uppercase; letter-spacing: 1.5px; color: #9ca3af; font-weight: 700; margin-bottom: 10px; border-bottom: 2px solid #e5e7eb; padding-bottom: 6px; }
      .info-line { display: flex; justify-content: space-between; padding: 5px 0; font-size: 13px; }
      .info-line .label { color: #6b7280; }
      .info-line .value { font-weight: 600; color: #1a1a2e; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 0; }
      thead th { background: #1a1a2e; color: white; padding: 12px 10px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.8px; font-weight: 700; }
      thead th:first-child { border-radius: 8px 0 0 0; }
      thead th:last-child { border-radius: 0 8px 0 0; }
      tbody tr { border-bottom: 1px solid #f0f0f0; }
      tbody tr:nth-child(even) { background: #f9fafb; }
      .total-section { margin-top: 0; border-top: 3px solid #1a1a2e; }
      .total-row { display: flex; justify-content: flex-end; align-items: center; padding: 8px 10px; }
      .total-row.sub { font-size: 13px; color: #6b7280; }
      .total-row.sub .val { font-weight: 600; color: #374151; min-width: 140px; text-align: right; }
      .total-row.grand { padding: 16px 10px; }
      .total-row.grand .label { font-size: 18px; font-weight: 800; color: #1a1a2e; }
      .total-row.grand .val { font-size: 24px; font-weight: 800; color: #6366f1; min-width: 180px; text-align: right; }
      .footer { margin-top: 50px; padding-top: 20px; border-top: 2px solid #e5e7eb; }
      .footer-note { font-size: 12px; color: #6b7280; text-align: center; line-height: 1.6; margin-bottom: 12px; }
      .footer-bottom { display: flex; justify-content: space-between; font-size: 10px; color: #9ca3af; }
      .watermark { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-30deg); font-size: 100px; font-weight: 900; color: rgba(220, 38, 38, 0.08); text-transform: uppercase; pointer-events: none; z-index: 0; }
    </style></head><body>
      ${d.statut === 'annule' ? '<div class="watermark">ANNULÉ</div>' : ''}
      <div class="page">
        <div class="header">
          <div class="company">
            <img src="${window.location.origin}/assets/images/logo.jpeg" alt="Logo" onerror="this.style.display='none'">
            <div>
              <div class="company-name">MAHAMANE MULTI SERVICES</div>
              <div class="company-sub">Gestion de Stock & Facturation</div>
            </div>
          </div>
          <div class="invoice-title">
            <div class="invoice-label">Devis</div>
            <div class="invoice-ref">${d.reference}</div>
            <div class="invoice-statut">${statutLabel}</div>
          </div>
        </div>
        <div class="separator"></div>
        <div class="info-grid">
          <div class="info-block">
            <div class="info-block-title">Client</div>
            <div style="font-size:16px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">${d.clientNom || 'Non spécifié'}</div>
            ${d.notes ? `<div style="font-size:12px;color:#6b7280;font-style:italic;">Note : ${d.notes}</div>` : ''}
          </div>
          <div class="info-block">
            <div class="info-block-title">Détails du devis</div>
            <div class="info-line"><span class="label">Date :</span><span class="value">${devisDate}</span></div>
            ${d.dateValidite ? `<div class="info-line"><span class="label">Validité :</span><span class="value">${new Date(d.dateValidite).toLocaleDateString('fr-FR')}</span></div>` : ''}
            <div class="info-line"><span class="label">Créé par :</span><span class="value">${d.utilisateurNom || '-'}</span></div>
            <div class="info-line"><span class="label">Articles :</span><span class="value">${lignes.length}</span></div>
            <div class="info-line"><span class="label">Unités totales :</span><span class="value">${totalQty}</span></div>
          </div>
        </div>
        <table>
          <thead><tr>
            <th style="text-align:center;width:40px;">#</th><th>Produit</th><th style="text-align:center;">Quantité</th><th style="text-align:right;">Prix unitaire</th><th style="text-align:right;">Montant</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <div class="total-section">
          <div class="total-row sub"><span class="label">Sous-total (${lignes.length} article(s)) :</span><span class="val">${formatFcfa(d.montantTotal)}</span></div>
          <div class="total-row sub"><span class="label">TVA :</span><span class="val">—</span></div>
          <div class="total-row grand"><span class="label">TOTAL :</span><span class="val">${formatFcfa(d.montantTotal)}</span></div>
        </div>
        <div class="footer">
          <div class="footer-note">Ce devis est valable ${d.dateValidite ? 'jusqu\'au ' + new Date(d.dateValidite).toLocaleDateString('fr-FR') : 'sous réserve de confirmation'}.<br>Merci pour votre confiance.</div>
          <div class="footer-bottom"><span>MAHAMANE MULTI SERVICES</span><span>Imprimé le ${dateStr} à ${timeStr}</span></div>
        </div>
      </div>
    </body></html>`;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
      setTimeout(() => printWindow.print(), 300);
    }
  }
}
