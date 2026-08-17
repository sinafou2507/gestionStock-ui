import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDialog } from '@angular/material/dialog';
import { FactureService } from '../../../core/services/facture.service';
import { ToastService } from '../../../core/services/toast.service';
import { Facture, Reglement } from '../../../core/models';
import { FcfaPipe } from '../../../shared/pipes/fcfa.pipe';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { ReglementDialogComponent, ReglementDialogResult } from '../reglement-dialog/reglement-dialog.component';

@Component({
  selector: 'app-facture-detail',
  standalone: true,
  imports: [
    CommonModule, RouterModule, MatButtonModule, MatIconModule,
    MatCardModule, MatTableModule, MatTooltipModule, MatProgressBarModule, FcfaPipe
  ],
  templateUrl: './facture-detail.component.html',
  styleUrl: './facture-detail.component.scss'
})
export class FactureDetailComponent implements OnInit {
  private factureService = inject(FactureService);
  private toastService = inject(ToastService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  facture: Facture | null = null;
  reglements: Reglement[] = [];
  loading = true;
  actionLoading = false;
  displayedColumns = ['index', 'produit', 'quantite', 'prixUnitaire', 'montantLigne'];

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadFacture(+id);
    }
  }

  loadFacture(id: number): void {
    this.loading = true;
    this.factureService.getFacture(id).subscribe({
      next: (data) => {
        this.facture = data;
        this.loading = false;
        this.loadReglements(id);
      },
      error: () => {
        this.toastService.error('Erreur lors du chargement de la facture');
        this.loading = false;
        this.router.navigate(['/factures']);
      },
    });
  }

  loadReglements(factureId: number): void {
    this.factureService.getReglements(factureId).subscribe({
      next: (data) => this.reglements = data,
      error: () => this.reglements = [],
    });
  }

  getPaymentProgress(): number {
    if (!this.facture || !this.facture.montantTotal) return 0;
    return Math.round(((this.facture.montantPaye || 0) / this.facture.montantTotal) * 100);
  }

  getModePaiementLabel(mode: string): string {
    switch (mode) {
      case 'especes': return 'Espèces';
      case 'cheque': return 'Chèque';
      case 'virement': return 'Virement';
      case 'mobile': return 'Mobile Money';
      default: return mode;
    }
  }

  getModePaiementIcon(mode: string): string {
    switch (mode) {
      case 'especes': return 'payments';
      case 'cheque': return 'account_balance';
      case 'virement': return 'swap_horiz';
      case 'mobile': return 'phone_android';
      default: return 'payments';
    }
  }

  ajouterReglement(): void {
    if (!this.facture) return;
    this.dialog.open(ReglementDialogComponent, {
      width: '540px',
      data: {
        resteAPayer: this.facture.resteAPayer || 0,
        montantTotal: this.facture.montantTotal,
        montantPaye: this.facture.montantPaye || 0,
      }
    }).afterClosed().subscribe((result: ReglementDialogResult | null) => {
      if (!result) return;
      this.actionLoading = true;
      this.factureService.ajouterReglement(this.facture!.id, result).subscribe({
        next: (res) => {
          this.toastService.success(res.message || 'Règlement enregistré');
          this.loadFacture(this.facture!.id);
          this.actionLoading = false;
        },
        error: () => { this.toastService.error('Erreur lors de l\'enregistrement'); this.actionLoading = false; },
      });
    });
  }

  supprimerReglement(reglementId: number): void {
    this.dialog.open(ConfirmDialogComponent, {
      width: '440px',
      data: {
        title: 'Supprimer le règlement',
        message: 'Supprimer ce règlement ? Le statut de la facture sera mis à jour.',
        icon: 'delete',
        color: 'warn',
        confirmText: 'Supprimer',
        cancelText: 'Annuler'
      } as ConfirmDialogData
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.actionLoading = true;
      this.factureService.supprimerReglement(reglementId).subscribe({
        next: () => {
          this.toastService.success('Règlement supprimé');
          this.loadFacture(this.facture!.id);
          this.actionLoading = false;
        },
        error: () => { this.toastService.error('Erreur'); this.actionLoading = false; },
      });
    });
  }

  getTotalQuantite(): number {
    return this.facture?.lignes?.reduce((s, l) => s + l.quantite, 0) || 0;
  }

  getStatutClass(statut: string): string {
    switch (statut) {
      case 'brouillon': return 'statut-brouillon';
      case 'validee': return 'statut-validee';
      case 'partielle': return 'statut-partielle';
      case 'payee': return 'statut-payee';
      case 'annulee': return 'statut-annulee';
      default: return 'statut-brouillon';
    }
  }

  getStatutIcon(statut: string): string {
    switch (statut) {
      case 'brouillon': return 'edit_note';
      case 'validee': return 'check_circle';
      case 'partielle': return 'hourglass_bottom';
      case 'payee': return 'paid';
      case 'annulee': return 'cancel';
      default: return 'help';
    }
  }

  getStatutLabel(statut: string): string {
    switch (statut) {
      case 'brouillon': return 'Brouillon';
      case 'validee': return 'Validée';
      case 'partielle': return 'Partiellement payée';
      case 'payee': return 'Payée';
      case 'annulee': return 'Annulée';
      default: return statut;
    }
  }

  getStatutTooltip(statut: string): string {
    switch (statut) {
      case 'brouillon': return 'En cours de rédaction — modifiable — aucun impact sur le stock';
      case 'validee': return 'Le stock a été déduit pour chaque ligne de produit';
      case 'partielle': return 'Des règlements ont été enregistrés — en attente du solde';
      case 'payee': return 'Paiement reçu et confirmé par le client';
      case 'annulee': return 'Facture annulée — le stock a été restauré si nécessaire';
      default: return '';
    }
  }

  valider(): void {
    if (!this.facture) return;
    this.dialog.open(ConfirmDialogComponent, {
      width: '440px',
      data: {
        title: 'Confirmer la validation',
        message: 'Valider cette facture ? Le stock sera déduit pour chaque produit. Cette action vérifie la disponibilité du stock.',
        icon: 'check_circle',
        color: 'success',
        confirmText: 'Valider',
        cancelText: 'Annuler'
      } as ConfirmDialogData
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.actionLoading = true;
      this.factureService.validerFacture(this.facture!.id).subscribe({
        next: () => {
          this.toastService.success('Facture validée avec succès');
          this.loadFacture(this.facture!.id);
          this.actionLoading = false;
        },
        error: () => {
          this.toastService.error('Erreur lors de la validation');
          this.actionLoading = false;
        },
      });
    });
  }

  payer(): void {
    if (!this.facture) return;
    this.dialog.open(ConfirmDialogComponent, {
      width: '440px',
      data: {
        title: 'Confirmer le paiement',
        message: 'Marquer cette facture comme payée ?',
        icon: 'payments',
        color: 'success',
        confirmText: 'Confirmer le paiement',
        cancelText: 'Annuler'
      } as ConfirmDialogData
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.actionLoading = true;
      this.factureService.payerFacture(this.facture!.id).subscribe({
        next: () => {
          this.toastService.success('Facture marquée comme payée');
          this.loadFacture(this.facture!.id);
          this.actionLoading = false;
        },
        error: () => {
          this.toastService.error('Erreur lors du paiement');
          this.actionLoading = false;
        },
      });
    });
  }

  annuler(): void {
    if (!this.facture) return;
    this.dialog.open(ConfirmDialogComponent, {
      width: '440px',
      data: {
        title: 'Confirmer l\'annulation',
        message: 'Annuler cette facture ? Si elle était validée, le stock sera restauré automatiquement. Cette action est irréversible.',
        icon: 'cancel',
        color: 'warn',
        confirmText: 'Annuler la facture',
        cancelText: 'Retour'
      } as ConfirmDialogData
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.actionLoading = true;
      this.factureService.annulerFacture(this.facture!.id).subscribe({
        next: () => {
          this.toastService.success('Facture annulée');
          this.loadFacture(this.facture!.id);
          this.actionLoading = false;
        },
        error: () => {
          this.toastService.error('Erreur lors de l\'annulation');
          this.actionLoading = false;
        },
      });
    });
  }

  // ─── Print Invoice ───
  printFacture(): void {
    if (!this.facture) return;
    const f = this.facture;
    const now = new Date();
    const dateStr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timeStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const factureDate = new Date(f.dateFacture).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
    const formatFcfa = (n: number) => n.toLocaleString('fr-FR') + ' FCFA';

    const lignes = f.lignes || [];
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

    const statutLabel = this.getStatutLabel(f.statut);
    const statutColor = f.statut === 'payee' ? '#059669' : f.statut === 'validee' ? '#2563eb' : f.statut === 'annulee' ? '#dc2626' : '#6b7280';
    const statutBg = f.statut === 'payee' ? '#ecfdf5' : f.statut === 'validee' ? '#eff6ff' : f.statut === 'annulee' ? '#fef2f2' : '#f3f4f6';

    const html = `
      <!DOCTYPE html>
      <html lang="fr">
      <head>
        <meta charset="UTF-8">
        <title>Facture ${f.reference} - MAHAMANE MULTI SERVICES</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; padding: 0; background: white; }
          .page { max-width: 800px; margin: 0 auto; padding: 40px; }

          /* Header */
          .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; }
          .company { display: flex; align-items: center; gap: 16px; }
          .company img { height: 65px; }
          .company-name { font-size: 24px; font-weight: 800; color: #1a1a2e; }
          .company-sub { font-size: 12px; color: #6b7280; margin-top: 2px; }
          .company-contact { font-size: 11px; color: #9ca3af; margin-top: 4px; }

          .invoice-title { text-align: right; }
          .invoice-label { font-size: 28px; font-weight: 800; color: #1a1a2e; letter-spacing: 2px; text-transform: uppercase; }
          .invoice-ref { font-size: 16px; font-weight: 700; color: #6366f1; margin-top: 4px; }
          .invoice-statut { display: inline-block; padding: 4px 16px; border-radius: 20px; font-size: 12px; font-weight: 700; margin-top: 8px; background: ${statutBg}; color: ${statutColor}; }

          /* Separator */
          .separator { height: 3px; background: linear-gradient(90deg, #1a1a2e, #6366f1); border-radius: 2px; margin-bottom: 32px; }

          /* Info Grid */
          .info-grid { display: flex; justify-content: space-between; margin-bottom: 32px; gap: 40px; }
          .info-block { flex: 1; }
          .info-block-title { font-size: 10px; text-transform: uppercase; letter-spacing: 1.5px; color: #9ca3af; font-weight: 700; margin-bottom: 10px; border-bottom: 2px solid #e5e7eb; padding-bottom: 6px; }
          .info-line { display: flex; justify-content: space-between; padding: 5px 0; font-size: 13px; }
          .info-line .label { color: #6b7280; }
          .info-line .value { font-weight: 600; color: #1a1a2e; }

          /* Table */
          table { width: 100%; border-collapse: collapse; margin-bottom: 0; }
          thead th { background: #1a1a2e; color: white; padding: 12px 10px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.8px; font-weight: 700; }
          thead th:first-child { border-radius: 8px 0 0 0; }
          thead th:last-child { border-radius: 0 8px 0 0; }
          tbody tr { border-bottom: 1px solid #f0f0f0; }
          tbody tr:nth-child(even) { background: #f9fafb; }

          /* Total Section */
          .total-section { margin-top: 0; border-top: 3px solid #1a1a2e; }
          .total-row { display: flex; justify-content: flex-end; align-items: center; padding: 8px 10px; }
          .total-row.sub { font-size: 13px; color: #6b7280; }
          .total-row.sub .val { font-weight: 600; color: #374151; min-width: 140px; text-align: right; }
          .total-row.grand { padding: 16px 10px; }
          .total-row.grand .label { font-size: 18px; font-weight: 800; color: #1a1a2e; }
          .total-row.grand .val { font-size: 24px; font-weight: 800; color: #6366f1; min-width: 180px; text-align: right; }

          /* Footer */
          .footer { margin-top: 50px; padding-top: 20px; border-top: 2px solid #e5e7eb; }
          .footer-note { font-size: 12px; color: #6b7280; text-align: center; line-height: 1.6; margin-bottom: 12px; }
          .footer-bottom { display: flex; justify-content: space-between; font-size: 10px; color: #9ca3af; }

          /* Watermark for cancelled */
          .watermark { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-30deg); font-size: 100px; font-weight: 900; color: rgba(220, 38, 38, 0.08); text-transform: uppercase; pointer-events: none; z-index: 0; }

          @media print {
            body { padding: 0; }
            .page { padding: 20px; }
          }
        </style>
      </head>
      <body>
        ${f.statut === 'annulee' ? '<div class="watermark">ANNULÉE</div>' : ''}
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
              <div class="invoice-label">Facture</div>
              <div class="invoice-ref">${f.reference}</div>
              <div class="invoice-statut">${statutLabel}</div>
            </div>
          </div>

          <div class="separator"></div>

          <div class="info-grid">
            <div class="info-block">
              <div class="info-block-title">Facturé à</div>
              <div style="font-size:16px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">${f.clientNom || 'Vente au comptoir'}</div>
              ${f.notes ? `<div style="font-size:12px;color:#6b7280;font-style:italic;">Note : ${f.notes}</div>` : ''}
            </div>
            <div class="info-block">
              <div class="info-block-title">Détails de la facture</div>
              <div class="info-line"><span class="label">Date :</span><span class="value">${factureDate}</span></div>
              <div class="info-line"><span class="label">Créée par :</span><span class="value">${f.utilisateurNom || '-'}</span></div>
              <div class="info-line"><span class="label">Articles :</span><span class="value">${lignes.length}</span></div>
              <div class="info-line"><span class="label">Unités totales :</span><span class="value">${totalQty}</span></div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="text-align:center;width:40px;">#</th>
                <th>Produit</th>
                <th style="text-align:center;">Quantité</th>
                <th style="text-align:right;">Prix unitaire</th>
                <th style="text-align:right;">Montant</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>

          <div class="total-section">
            <div class="total-row sub">
              <span class="label">Sous-total (${lignes.length} article(s)) :</span>
              <span class="val">${formatFcfa(f.montantTotal)}</span>
            </div>
            <div class="total-row sub">
              <span class="label">TVA :</span>
              <span class="val">—</span>
            </div>
            <div class="total-row grand">
              <span class="label">TOTAL À PAYER :</span>
              <span class="val">${formatFcfa(f.montantTotal)}</span>
            </div>
          </div>

          <div class="footer">
            <div class="footer-note">
              Merci pour votre confiance.<br>
              Cette facture est générée par le système de gestion MAHAMANE MULTI SERVICES.
            </div>
            <div class="footer-bottom">
              <span>MAHAMANE MULTI SERVICES</span>
              <span>Imprimé le ${dateStr} à ${timeStr}</span>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
      setTimeout(() => printWindow.print(), 300);
    }
  }
}
