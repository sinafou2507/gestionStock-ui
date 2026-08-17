import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { BonCommandeService } from '../../../core/services/bon-commande.service';
import { FournisseurService } from '../../../core/services/fournisseur.service';
import { ProduitService } from '../../../core/services/produit.service';
import { ToastService } from '../../../core/services/toast.service';
import { Fournisseur, Produit } from '../../../core/models';
import { FcfaPipe } from '../../../shared/pipes/fcfa.pipe';

interface LigneForm {
  produitId: number;
  produitNom?: string;
  quantite: number;
  prixUnitaire: number;
  montantLigne: number;
}

@Component({
  selector: 'app-bon-commande-form',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterModule, MatButtonModule, MatIconModule,
    MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatTableModule, MatTooltipModule, MatAutocompleteModule, FcfaPipe
  ],
  templateUrl: './bon-commande-form.component.html',
  styleUrl: './bon-commande-form.component.scss'
})
export class BonCommandeFormComponent implements OnInit {
  private bonCommandeService = inject(BonCommandeService);
  private fournisseurService = inject(FournisseurService);
  private produitService = inject(ProduitService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  isEdit = false;
  bonId: number | null = null;
  loading = false;
  saving = false;

  fournisseurs: Fournisseur[] = [];
  produits: Produit[] = [];
  filteredProduits: Produit[] = [];
  produitSearch = '';

  form = {
    fournisseurId: null as number | null,
    dateReceptionPrevue: '',
    notes: '',
  };

  lignes: LigneForm[] = [];
  displayedColumns = ['index', 'produit', 'quantite', 'prixUnitaire', 'montantLigne', 'actions'];

  ngOnInit(): void {
    this.loadFournisseurs();
    this.loadProduits();

    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.isEdit = true;
      this.bonId = +id;
      this.loadBon(this.bonId);
    }
  }

  loadFournisseurs(): void {
    this.fournisseurService.getFournisseurs().subscribe({
      next: (data) => this.fournisseurs = data,
      error: () => this.toastService.error('Erreur lors du chargement des fournisseurs'),
    });
  }

  loadProduits(): void {
    this.produitService.getProduits().subscribe({
      next: (data) => { this.produits = data; this.filteredProduits = data; },
      error: () => this.toastService.error('Erreur lors du chargement des produits'),
    });
  }

  loadBon(id: number): void {
    this.loading = true;
    this.bonCommandeService.getBonCommande(id).subscribe({
      next: (bon) => {
        this.form.fournisseurId = bon.fournisseurId;
        this.form.dateReceptionPrevue = bon.dateReceptionPrevue || '';
        this.form.notes = bon.notes || '';
        this.lignes = (bon.lignes || []).map(l => ({
          produitId: l.produitId,
          produitNom: l.produitNom,
          quantite: l.quantiteCommandee,
          prixUnitaire: l.prixUnitaire,
          montantLigne: l.montantLigne,
        }));
        this.loading = false;
      },
      error: () => {
        this.toastService.error('Erreur lors du chargement');
        this.loading = false;
        this.router.navigate(['/bons-commande']);
      },
    });
  }

  filterProduits(): void {
    if (typeof this.produitSearch !== 'string') return;
    const search = this.produitSearch.trim().toLowerCase();
    if (!search) { this.filteredProduits = this.produits; } else {
      this.filteredProduits = this.produits.filter(p => p.nom.toLowerCase().includes(search) || (p.sku || '').toLowerCase().includes(search));
    }
  }

  selectProduit(produit: Produit): void {
    const existing = this.lignes.find(l => l.produitId === produit.id);
    if (existing) {
      existing.quantite += 1;
      existing.montantLigne = existing.quantite * existing.prixUnitaire;
    } else {
      const prixAchat = (produit as any).prixAchat || produit.prixUnitaire || 0;
      this.lignes = [...this.lignes, {
        produitId: produit.id,
        produitNom: produit.nom,
        quantite: 1,
        prixUnitaire: prixAchat,
        montantLigne: prixAchat,
      }];
    }
    this.produitSearch = '';
    this.filteredProduits = this.produits;
  }

  displayProduit(produit: Produit): string { return ''; }

  updateLigne(ligne: LigneForm): void { ligne.montantLigne = ligne.quantite * ligne.prixUnitaire; }
  incrementQty(ligne: LigneForm): void { ligne.quantite += 1; this.updateLigne(ligne); }
  decrementQty(ligne: LigneForm): void { if (ligne.quantite > 1) { ligne.quantite -= 1; this.updateLigne(ligne); } }
  removeLigne(index: number): void { this.lignes = this.lignes.filter((_, i) => i !== index); }

  get montantTotal(): number { return this.lignes.reduce((sum, l) => sum + l.montantLigne, 0); }
  get isFormValid(): boolean { return !!this.form.fournisseurId && this.lignes.length > 0 && this.lignes.every(l => l.quantite > 0 && l.prixUnitaire >= 0); }

  getFournisseurName(): string {
    if (!this.form.fournisseurId) return 'Non sélectionné';
    const f = this.fournisseurs.find(f => f.id === this.form.fournisseurId);
    return f ? f.nom : '-';
  }

  getTotalQuantite(): number { return this.lignes.reduce((sum, l) => sum + l.quantite, 0); }

  saveBrouillon(): void { this.save(); }

  private save(): void {
    if (!this.isFormValid) return;
    this.saving = true;
    const payload: any = {
      fournisseurId: this.form.fournisseurId,
      dateReceptionPrevue: this.form.dateReceptionPrevue || null,
      notes: this.form.notes,
      lignes: this.lignes.map(l => ({ produitId: l.produitId, quantite: l.quantite, prixUnitaire: l.prixUnitaire })),
    };

    const obs = this.isEdit
      ? this.bonCommandeService.updateBonCommande(this.bonId!, payload)
      : this.bonCommandeService.createBonCommande(payload);

    obs.subscribe({
      next: () => {
        this.toastService.success(this.isEdit ? 'Bon de commande mis à jour' : 'Bon de commande créé');
        this.router.navigate(['/bons-commande']);
      },
      error: () => { this.toastService.error('Erreur lors de l\'enregistrement'); this.saving = false; },
    });
  }
}
