import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../core/services/auth.service';
import { ParametrageService } from '../../core/services/parametrage.service';
import { ThemeService } from '../../core/services/theme.service';
import { TranslateService } from '../../core/services/translate.service';

@Component({
  selector: 'app-parametres',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatTabsModule, MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatSlideToggleModule, MatSelectModule,
    MatSnackBarModule, MatProgressBarModule, MatTooltipModule, MatDividerModule,
  ],
  templateUrl: './parametres.component.html',
  styleUrl: './parametres.component.scss'
})
export class ParametresComponent implements OnInit {
  authService = inject(AuthService);
  parametrageService = inject(ParametrageService);
  themeService = inject(ThemeService);
  translateService = inject(TranslateService);
  private snackBar = inject(MatSnackBar);

  loading = false;
  saving = false;

  // Entreprise
  entrepriseNom = '';
  entrepriseAdresse = '';
  entrepriseTelephone = '';
  entrepriseEmail = '';
  entrepriseSiret = '';
  entrepriseLogo = '';
  entrepriseDevise = 'FCFA';

  // Apparence
  densiteAffichage = 'normal';

  // Facturation
  facturationTva = '18';
  facturationConditionsPaiement = '30';
  facturationMentionsLegales = '';
  facturationPrefixeFacture = 'FAC-';
  facturationInfosBancaires = '';

  // Stock
  stockSeuilAlerte = '10';
  stockAlertesEmail = false;
  stockFrequenceVerification = '24';

  // Notifications
  notificationsActives = true;
  notificationsPolling = '60';
  notificationsStockBas = true;
  notificationsNouvellesCommandes = true;
  notificationsFacturesImpayees = true;

  // Sécurité
  securiteDureeSession = '60';
  securiteChangementMdp = false;
  securiteLongueurMdp = '8';

  ngOnInit(): void {
    this.loadParametres();
  }

  loadParametres(): void {
    this.loading = true;
    this.parametrageService.loadParametres().subscribe({
      next: (data) => {
        this.applyParametres(data);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  private applyParametres(data: any): void {
    const e = data['entreprise'] || {};
    this.entrepriseNom = e['entreprise_nom'] || '';
    this.entrepriseAdresse = e['entreprise_adresse'] || '';
    this.entrepriseTelephone = e['entreprise_telephone'] || '';
    this.entrepriseEmail = e['entreprise_email'] || '';
    this.entrepriseSiret = e['entreprise_siret'] || '';
    this.entrepriseLogo = e['entreprise_logo'] || '';
    this.entrepriseDevise = e['entreprise_devise'] || 'FCFA';

    const f = data['facturation'] || {};
    this.facturationTva = f['facturation_tva'] || '18';
    this.facturationConditionsPaiement = f['facturation_conditions_paiement'] || '30';
    this.facturationMentionsLegales = f['facturation_mentions_legales'] || '';
    this.facturationPrefixeFacture = f['facturation_prefixe_facture'] || 'FAC-';
    this.facturationInfosBancaires = f['facturation_infos_bancaires'] || '';

    const s = data['stock'] || {};
    this.stockSeuilAlerte = s['stock_seuil_alerte'] || '10';
    this.stockAlertesEmail = s['stock_alertes_email'] === 'true';
    this.stockFrequenceVerification = s['stock_frequence_verification'] || '24';

    const n = data['notifications'] || {};
    this.notificationsActives = n['notifications_actives'] !== 'false';
    this.notificationsPolling = n['notifications_polling'] || '60';
    this.notificationsStockBas = n['notifications_stock_bas'] !== 'false';
    this.notificationsNouvellesCommandes = n['notifications_nouvelles_commandes'] !== 'false';
    this.notificationsFacturesImpayees = n['notifications_factures_impayees'] !== 'false';

    const sec = data['securite'] || {};
    this.securiteDureeSession = sec['securite_duree_session'] || '60';
    this.securiteChangementMdp = sec['securite_changement_mdp'] === 'true';
    this.securiteLongueurMdp = sec['securite_longueur_mdp'] || '8';
  }

  saveEntreprise(): void {
    this.save({
      entreprise: {
        entreprise_nom: this.entrepriseNom,
        entreprise_adresse: this.entrepriseAdresse,
        entreprise_telephone: this.entrepriseTelephone,
        entreprise_email: this.entrepriseEmail,
        entreprise_siret: this.entrepriseSiret,
        entreprise_logo: this.entrepriseLogo,
        entreprise_devise: this.entrepriseDevise,
      }
    });
  }

  saveApparence(): void {
    localStorage.setItem('densite_affichage', this.densiteAffichage);
    document.documentElement.setAttribute('data-density', this.densiteAffichage);
    this.snackBar.open('Paramètres d\'apparence sauvegardés', 'OK', { duration: 3000 });
  }

  saveFacturation(): void {
    this.save({
      facturation: {
        facturation_tva: this.facturationTva,
        facturation_conditions_paiement: this.facturationConditionsPaiement,
        facturation_mentions_legales: this.facturationMentionsLegales,
        facturation_prefixe_facture: this.facturationPrefixeFacture,
        facturation_infos_bancaires: this.facturationInfosBancaires,
      }
    });
  }

  saveStock(): void {
    this.save({
      stock: {
        stock_seuil_alerte: this.stockSeuilAlerte,
        stock_alertes_email: String(this.stockAlertesEmail),
        stock_frequence_verification: this.stockFrequenceVerification,
      }
    });
  }

  saveNotifications(): void {
    this.save({
      notifications: {
        notifications_actives: String(this.notificationsActives),
        notifications_polling: this.notificationsPolling,
        notifications_stock_bas: String(this.notificationsStockBas),
        notifications_nouvelles_commandes: String(this.notificationsNouvellesCommandes),
        notifications_factures_impayees: String(this.notificationsFacturesImpayees),
      }
    });
  }

  saveSecurite(): void {
    this.save({
      securite: {
        securite_duree_session: this.securiteDureeSession,
        securite_changement_mdp: String(this.securiteChangementMdp),
        securite_longueur_mdp: this.securiteLongueurMdp,
      }
    });
  }

  private save(data: any): void {
    this.saving = true;
    this.parametrageService.saveParametres(data).subscribe({
      next: () => {
        this.saving = false;
        this.snackBar.open('Paramètres sauvegardés avec succès', 'OK', { duration: 3000 });
      },
      error: () => {
        this.saving = false;
        this.snackBar.open('Erreur lors de la sauvegarde', 'OK', { duration: 3000 });
      }
    });
  }

  exportData(format: string): void {
    this.parametrageService.exportData(format).subscribe({
      next: (res) => {
        const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `parametres_export_${new Date().toISOString().split('T')[0]}.${format}`;
        a.click();
        URL.revokeObjectURL(url);
        this.snackBar.open('Export terminé', 'OK', { duration: 3000 });
      },
      error: () => {
        this.snackBar.open('Erreur lors de l\'export', 'OK', { duration: 3000 });
      }
    });
  }

  onLogoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.entrepriseLogo = e.target?.result as string;
      };
      reader.readAsDataURL(input.files[0]);
    }
  }

  removeLogo(): void {
    this.entrepriseLogo = '';
  }
}
