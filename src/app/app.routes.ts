import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/login/login.component').then(m => m.LoginComponent),
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [authGuard],
  },
  {
    path: 'produits',
    loadComponent: () => import('./features/produits/produit-list/produit-list.component').then(m => m.ProduitListComponent),
    canActivate: [authGuard],
  },
  {
    path: 'categories',
    loadComponent: () => import('./features/categories/categorie-list/categorie-list.component').then(m => m.CategorieListComponent),
    canActivate: [authGuard],
  },
  {
    path: 'mouvements',
    loadComponent: () => import('./features/mouvements/mouvement-list/mouvement-list.component').then(m => m.MouvementListComponent),
    canActivate: [authGuard],
  },
  {
    path: 'inventaires',
    loadComponent: () => import('./features/inventaires/inventaire-list/inventaire-list.component').then(m => m.InventaireListComponent),
    canActivate: [authGuard],
  },
  {
    path: 'inventaires/:id',
    loadComponent: () => import('./features/inventaires/inventaire-detail/inventaire-detail.component').then(m => m.InventaireDetailComponent),
    canActivate: [authGuard],
  },
  {
    path: 'reapprovisionnement',
    loadComponent: () => import('./features/reapprovisionnement/reappro-page/reappro-page.component').then(m => m.ReapproPageComponent),
    canActivate: [authGuard],
  },
  {
    path: 'fournisseurs',
    loadComponent: () => import('./features/fournisseurs/fournisseur-list/fournisseur-list.component').then(m => m.FournisseurListComponent),
    canActivate: [authGuard],
  },
  {
    path: 'clients',
    loadComponent: () => import('./features/clients/client-list/client-list.component').then(m => m.ClientListComponent),
    canActivate: [authGuard],
  },
  {
    path: 'factures',
    loadComponent: () => import('./features/factures/facture-list/facture-list.component').then(m => m.FactureListComponent),
    canActivate: [authGuard],
  },
  {
    path: 'factures/new',
    loadComponent: () => import('./features/factures/facture-form/facture-form.component').then(m => m.FactureFormComponent),
    canActivate: [authGuard],
  },
  {
    path: 'factures/:id/edit',
    loadComponent: () => import('./features/factures/facture-form/facture-form.component').then(m => m.FactureFormComponent),
    canActivate: [authGuard],
  },
  {
    path: 'factures/:id',
    loadComponent: () => import('./features/factures/facture-detail/facture-detail.component').then(m => m.FactureDetailComponent),
    canActivate: [authGuard],
  },
  {
    path: 'devis',
    loadComponent: () => import('./features/devis/devis-list/devis-list.component').then(m => m.DevisListComponent),
    canActivate: [authGuard],
  },
  {
    path: 'devis/new',
    loadComponent: () => import('./features/devis/devis-form/devis-form.component').then(m => m.DevisFormComponent),
    canActivate: [authGuard],
  },
  {
    path: 'devis/:id/edit',
    loadComponent: () => import('./features/devis/devis-form/devis-form.component').then(m => m.DevisFormComponent),
    canActivate: [authGuard],
  },
  {
    path: 'devis/:id',
    loadComponent: () => import('./features/devis/devis-detail/devis-detail.component').then(m => m.DevisDetailComponent),
    canActivate: [authGuard],
  },
  {
    path: 'bons-commande',
    loadComponent: () => import('./features/bons-commande/bon-commande-list/bon-commande-list.component').then(m => m.BonCommandeListComponent),
    canActivate: [authGuard],
  },
  {
    path: 'bons-commande/new',
    loadComponent: () => import('./features/bons-commande/bon-commande-form/bon-commande-form.component').then(m => m.BonCommandeFormComponent),
    canActivate: [authGuard],
  },
  {
    path: 'bons-commande/:id/edit',
    loadComponent: () => import('./features/bons-commande/bon-commande-form/bon-commande-form.component').then(m => m.BonCommandeFormComponent),
    canActivate: [authGuard],
  },
  {
    path: 'bons-commande/:id',
    loadComponent: () => import('./features/bons-commande/bon-commande-detail/bon-commande-detail.component').then(m => m.BonCommandeDetailComponent),
    canActivate: [authGuard],
  },
  {
    path: 'alertes',
    loadComponent: () => import('./features/alertes/alertes.component').then(m => m.AlertesComponent),
    canActivate: [authGuard],
  },
  {
    path: 'utilisateurs',
    loadComponent: () => import('./features/utilisateurs/utilisateur-list/utilisateur-list.component').then(m => m.UtilisateurListComponent),
    canActivate: [authGuard, roleGuard],
  },
  {
    path: 'rapports',
    loadComponent: () => import('./features/rapports/rapports.component').then(m => m.RapportsComponent),
    canActivate: [authGuard, roleGuard],
  },
  {
    path: 'import',
    loadComponent: () => import('./features/import/import.component').then(m => m.ImportComponent),
    canActivate: [authGuard, roleGuard],
  },
  {
    path: 'profil',
    loadComponent: () => import('./features/profil/profil.component').then(m => m.ProfilComponent),
    canActivate: [authGuard],
  },
  {
    path: 'audit',
    loadComponent: () => import('./features/audit/audit.component').then(m => m.AuditComponent),
    canActivate: [authGuard, roleGuard],
  },
  {
    path: 'parametres',
    loadComponent: () => import('./features/parametres/parametres.component').then(m => m.ParametresComponent),
    canActivate: [authGuard],
  },
  {
    path: 'mobile-scan',
    loadComponent: () => import('./features/mobile-scan/mobile-scan.component').then(m => m.MobileScanComponent),
    canActivate: [authGuard],
  },
  {
    path: 'qr-test',
    loadComponent: () => import('./features/qr-test/qr-test.component').then(m => m.QrTestComponent),
    canActivate: [authGuard],
  },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
