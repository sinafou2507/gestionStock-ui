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
import { BonCommandeService } from '../../../core/services/bon-commande.service';
import { ToastService } from '../../../core/services/toast.service';
import { BonCommande } from '../../../core/models';
import { FcfaPipe } from '../../../shared/pipes/fcfa.pipe';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { ReceptionDialogComponent } from '../reception-dialog/reception-dialog.component';

@Component({
  selector: 'app-bon-commande-detail',
  standalone: true,
  imports: [
    CommonModule, RouterModule, MatButtonModule, MatIconModule,
    MatCardModule, MatTableModule, MatTooltipModule, MatProgressBarModule, FcfaPipe
  ],
  templateUrl: './bon-commande-detail.component.html',
  styleUrl: './bon-commande-detail.component.scss'
})
export class BonCommandeDetailComponent implements OnInit {
  private bonCommandeService = inject(BonCommandeService);
  private toastService = inject(ToastService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  bon: BonCommande | null = null;
  loading = true;
  actionLoading = false;
  displayedColumns = ['index', 'produit', 'quantiteCommandee', 'quantiteRecue', 'progression', 'prixUnitaire', 'montantLigne'];

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.loadBon(+id);
  }

  loadBon(id: number): void {
    this.loading = true;
    this.bonCommandeService.getBonCommande(id).subscribe({
      next: (data) => { this.bon = data; this.loading = false; },
      error: () => { this.toastService.error('Erreur lors du chargement'); this.loading = false; this.router.navigate(['/bons-commande']); },
    });
  }

  getStatutClass(statut: string): string {
    switch (statut) {
      case 'brouillon': return 'statut-brouillon';
      case 'validee': return 'statut-validee';
      case 'envoyee': return 'statut-envoyee';
      case 'recue_partiel': return 'statut-recue-partiel';
      case 'recue': return 'statut-recue';
      case 'annulee': return 'statut-annulee';
      default: return 'statut-brouillon';
    }
  }

  getStatutIcon(statut: string): string {
    switch (statut) {
      case 'brouillon': return 'edit_note';
      case 'validee': return 'check_circle';
      case 'envoyee': return 'send';
      case 'recue_partiel': return 'local_shipping';
      case 'recue': return 'inventory';
      case 'annulee': return 'cancel';
      default: return 'help';
    }
  }

  getStatutLabel(statut: string): string {
    switch (statut) {
      case 'brouillon': return 'Brouillon';
      case 'validee': return 'Validée';
      case 'envoyee': return 'Envoyée';
      case 'recue_partiel': return 'Reçue partiel.';
      case 'recue': return 'Reçue';
      case 'annulee': return 'Annulée';
      default: return statut;
    }
  }

  getStatutTooltip(statut: string): string {
    switch (statut) {
      case 'brouillon': return 'En cours de rédaction — modifiable';
      case 'validee': return 'Validée — prête à envoyer au fournisseur';
      case 'envoyee': return 'Envoyée au fournisseur — en attente de réception';
      case 'recue_partiel': return 'Réception partielle — en attente du reste';
      case 'recue': return 'Entièrement réceptionnée — stock mis à jour';
      case 'annulee': return 'Bon de commande annulé';
      default: return '';
    }
  }

  getReceptionProgress(ligne: any): number {
    if (!ligne.quantiteCommandee) return 0;
    return Math.round((ligne.quantiteRecue / ligne.quantiteCommandee) * 100);
  }

  valider(): void {
    if (!this.bon) return;
    this.dialog.open(ConfirmDialogComponent, {
      width: '440px',
      data: { title: 'Valider le bon', message: 'Valider ce bon de commande ?', icon: 'check_circle', color: 'success', confirmText: 'Valider', cancelText: 'Annuler' } as ConfirmDialogData
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.actionLoading = true;
      this.bonCommandeService.validerBonCommande(this.bon!.id).subscribe({
        next: () => { this.toastService.success('Bon validé'); this.loadBon(this.bon!.id); this.actionLoading = false; },
        error: () => { this.toastService.error('Erreur'); this.actionLoading = false; },
      });
    });
  }

  envoyer(): void {
    if (!this.bon) return;
    this.dialog.open(ConfirmDialogComponent, {
      width: '440px',
      data: { title: 'Envoyer au fournisseur', message: 'Marquer ce bon comme envoyé au fournisseur ?', icon: 'send', color: 'primary', confirmText: 'Envoyer', cancelText: 'Annuler' } as ConfirmDialogData
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.actionLoading = true;
      this.bonCommandeService.envoyerBonCommande(this.bon!.id).subscribe({
        next: () => { this.toastService.success('Bon envoyé'); this.loadBon(this.bon!.id); this.actionLoading = false; },
        error: () => { this.toastService.error('Erreur'); this.actionLoading = false; },
      });
    });
  }

  receptionner(): void {
    if (!this.bon) return;
    const lignes = (this.bon.lignes || []).filter(l => l.quantiteRecue < l.quantiteCommandee);
    if (lignes.length === 0) {
      this.toastService.info('Toutes les lignes sont déjà réceptionnées');
      return;
    }

    this.dialog.open(ReceptionDialogComponent, {
      width: '600px',
      data: { lignes }
    }).afterClosed().subscribe((receptions: { ligneId: number; quantite: number }[] | null) => {
      if (!receptions || receptions.length === 0) return;
      this.actionLoading = true;
      this.bonCommandeService.receptionner(this.bon!.id, receptions).subscribe({
        next: (result) => {
          this.toastService.success(result.message || 'Réception enregistrée');
          this.loadBon(this.bon!.id);
          this.actionLoading = false;
        },
        error: () => { this.toastService.error('Erreur lors de la réception'); this.actionLoading = false; },
      });
    });
  }

  annuler(): void {
    if (!this.bon) return;
    this.dialog.open(ConfirmDialogComponent, {
      width: '440px',
      data: { title: 'Annuler le bon', message: 'Annuler ce bon de commande ? Cette action est irréversible.', icon: 'cancel', color: 'warn', confirmText: 'Annuler le bon', cancelText: 'Retour' } as ConfirmDialogData
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.actionLoading = true;
      this.bonCommandeService.annulerBonCommande(this.bon!.id).subscribe({
        next: () => { this.toastService.success('Bon annulé'); this.loadBon(this.bon!.id); this.actionLoading = false; },
        error: () => { this.toastService.error('Erreur'); this.actionLoading = false; },
      });
    });
  }

  printBon(): void {
    if (!this.bon) return;
    const b = this.bon;
    const now = new Date();
    const dateStr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timeStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const formatFcfa = (n: number) => n.toLocaleString('fr-FR') + ' FCFA';
    const lignes = b.lignes || [];

    const rows = lignes.map((l, i) => `<tr>
      <td style="text-align:center;color:#6b7280;font-size:12px;padding:12px 10px;">${i + 1}</td>
      <td style="padding:12px 10px;font-weight:600;color:#1a1a2e;">${l.produitNom}</td>
      <td style="text-align:center;padding:12px 10px;font-weight:700;">${l.quantiteCommandee}</td>
      <td style="text-align:center;padding:12px 10px;">${l.quantiteRecue}</td>
      <td style="text-align:right;padding:12px 10px;">${formatFcfa(l.prixUnitaire)}</td>
      <td style="text-align:right;padding:12px 10px;font-weight:700;color:#1a1a2e;">${formatFcfa(l.montantLigne)}</td>
    </tr>`).join('');

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Bon ${b.reference}</title>
    <style>* { margin:0;padding:0;box-sizing:border-box; } body { font-family:'Segoe UI',sans-serif;color:#333;background:white; } .page { max-width:800px;margin:0 auto;padding:40px; }
    .header { display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:40px; }
    .company { display:flex;align-items:center;gap:16px; } .company img { height:65px; }
    .company-name { font-size:24px;font-weight:800;color:#1a1a2e; } .company-sub { font-size:12px;color:#6b7280; }
    .invoice-title { text-align:right; } .invoice-label { font-size:28px;font-weight:800;color:#1a1a2e;letter-spacing:2px;text-transform:uppercase; }
    .invoice-ref { font-size:16px;font-weight:700;color:#6366f1;margin-top:4px; }
    .separator { height:3px;background:linear-gradient(90deg,#1a1a2e,#6366f1);border-radius:2px;margin-bottom:32px; }
    .info-grid { display:flex;justify-content:space-between;margin-bottom:32px;gap:40px; } .info-block { flex:1; }
    .info-block-title { font-size:10px;text-transform:uppercase;letter-spacing:1.5px;color:#9ca3af;font-weight:700;margin-bottom:10px;border-bottom:2px solid #e5e7eb;padding-bottom:6px; }
    .info-line { display:flex;justify-content:space-between;padding:5px 0;font-size:13px; } .info-line .label { color:#6b7280; } .info-line .value { font-weight:600;color:#1a1a2e; }
    table { width:100%;border-collapse:collapse; } thead th { background:#1a1a2e;color:white;padding:12px 10px;font-size:11px;text-transform:uppercase;letter-spacing:0.8px;font-weight:700; }
    thead th:first-child { border-radius:8px 0 0 0; } thead th:last-child { border-radius:0 8px 0 0; }
    tbody tr { border-bottom:1px solid #f0f0f0; } tbody tr:nth-child(even) { background:#f9fafb; }
    .total-section { margin-top:0;border-top:3px solid #1a1a2e; }
    .total-row { display:flex;justify-content:flex-end;align-items:center;padding:16px 10px; }
    .total-row .label { font-size:18px;font-weight:800;color:#1a1a2e; }
    .total-row .val { font-size:24px;font-weight:800;color:#6366f1;min-width:180px;text-align:right; }
    .footer { margin-top:50px;padding-top:20px;border-top:2px solid #e5e7eb; }
    .footer-note { font-size:12px;color:#6b7280;text-align:center;line-height:1.6;margin-bottom:12px; }
    .footer-bottom { display:flex;justify-content:space-between;font-size:10px;color:#9ca3af; }
    </style></head><body><div class="page">
    <div class="header"><div class="company"><img src="${window.location.origin}/assets/images/logo.jpeg" alt="Logo" onerror="this.style.display='none'"><div><div class="company-name">MAHAMANE MULTI SERVICES</div><div class="company-sub">Gestion de Stock</div></div></div>
    <div class="invoice-title"><div class="invoice-label">Bon de Commande</div><div class="invoice-ref">${b.reference}</div></div></div>
    <div class="separator"></div>
    <div class="info-grid"><div class="info-block"><div class="info-block-title">Fournisseur</div><div style="font-size:16px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">${b.fournisseurNom || '-'}</div></div>
    <div class="info-block"><div class="info-block-title">Détails</div>
    <div class="info-line"><span class="label">Date :</span><span class="value">${new Date(b.dateBonCommande).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}</span></div>
    ${b.dateReceptionPrevue ? `<div class="info-line"><span class="label">Réception prévue :</span><span class="value">${new Date(b.dateReceptionPrevue).toLocaleDateString('fr-FR')}</span></div>` : ''}
    <div class="info-line"><span class="label">Créé par :</span><span class="value">${b.utilisateurNom || '-'}</span></div>
    </div></div>
    <table><thead><tr><th style="text-align:center;width:40px;">#</th><th>Produit</th><th style="text-align:center;">Commandé</th><th style="text-align:center;">Reçu</th><th style="text-align:right;">Prix unit.</th><th style="text-align:right;">Montant</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="total-section"><div class="total-row"><span class="label">TOTAL :</span><span class="val">${formatFcfa(b.montantTotal)}</span></div></div>
    <div class="footer"><div class="footer-note">Ce bon de commande est émis par MAHAMANE MULTI SERVICES.</div><div class="footer-bottom"><span>MAHAMANE MULTI SERVICES</span><span>Imprimé le ${dateStr} à ${timeStr}</span></div></div>
    </div></body></html>`;

    const w = window.open('', '_blank');
    if (w) { w.document.write(html); w.document.close(); setTimeout(() => w.print(), 300); }
  }
}
