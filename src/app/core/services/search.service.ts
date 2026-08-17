import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, map, of } from 'rxjs';
import { ProduitService } from './produit.service';
import { MouvementService } from './mouvement.service';
import { Produit, Mouvement } from '../models';

export interface SearchResult {
  title: string;
  subtitle: string;
  icon: string;
  category: string;
  route: string;
}

@Injectable({ providedIn: 'root' })
export class SearchService {
  private produitService = inject(ProduitService);
  private mouvementService = inject(MouvementService);

  private produitsCache: Produit[] = [];
  private mouvementsCache: Mouvement[] = [];
  private loaded = false;

  search(query: string): Observable<SearchResult[]> {
    if (!this.loaded) {
      return forkJoin([
        this.produitService.getProduits(),
        this.mouvementService.getMouvements(),
      ]).pipe(
        map(([produits, mouvements]) => {
          this.produitsCache = produits;
          this.mouvementsCache = mouvements;
          this.loaded = true;
          return this.filterResults(query);
        })
      );
    }
    return of(this.filterResults(query));
  }

  private filterResults(query: string): SearchResult[] {
    const q = query.toLowerCase();
    const results: SearchResult[] = [];

    // Search products
    this.produitsCache
      .filter(p => p.nom.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q))
      .slice(0, 5)
      .forEach(p => {
        results.push({
          title: p.nom,
          subtitle: `Stock: ${p.quantiteStock} | Prix: ${p.prixUnitaire} FCFA`,
          icon: 'inventory',
          category: 'Produit',
          route: '/produits',
        });
      });

    // Search movements
    this.mouvementsCache
      .filter(m => m.produitNom.toLowerCase().includes(q) || m.utilisateurNom.toLowerCase().includes(q) || (m.motif || '').toLowerCase().includes(q))
      .slice(0, 5)
      .forEach(m => {
        results.push({
          title: `${m.produitNom} - ${m.typeMouvement === 'sortie' ? 'Sortie' : 'Entree'}`,
          subtitle: `${m.quantite} unites par ${m.utilisateurNom}`,
          icon: 'swap_horiz',
          category: 'Mouvement',
          route: '/mouvements',
        });
      });

    // Static pages
    const pages = [
      { name: 'Dashboard', route: '/dashboard', icon: 'dashboard' },
      { name: 'Produits', route: '/produits', icon: 'inventory' },
      { name: 'Mouvements', route: '/mouvements', icon: 'swap_horiz' },
      { name: 'Reapprovisionnement', route: '/reapprovisionnement', icon: 'local_shipping' },
      { name: 'Alertes', route: '/alertes', icon: 'notifications' },
      { name: 'Utilisateurs', route: '/utilisateurs', icon: 'people' },
      { name: 'Rapports', route: '/rapports', icon: 'assessment' },
      { name: 'Profil', route: '/profil', icon: 'person' },
      { name: 'Audit', route: '/audit', icon: 'history' },
    ];

    pages
      .filter(p => p.name.toLowerCase().includes(q))
      .forEach(p => {
        results.push({
          title: p.name,
          subtitle: 'Page',
          icon: p.icon,
          category: 'Navigation',
          route: p.route,
        });
      });

    return results.slice(0, 12);
  }
}
