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
import { DevisService } from '../../../core/services/devis.service';
import { ClientService } from '../../../core/services/client.service';
import { ProduitService } from '../../../core/services/produit.service';
import { ToastService } from '../../../core/services/toast.service';
import { Client, Produit, LigneDevis } from '../../../core/models';
import { FcfaPipe } from '../../../shared/pipes/fcfa.pipe';

@Component({
  selector: 'app-devis-form',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterModule, MatButtonModule, MatIconModule,
    MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatTableModule, MatTooltipModule, MatAutocompleteModule, FcfaPipe
  ],
  templateUrl: './devis-form.component.html',
  styleUrl: './devis-form.component.scss'
})
export class DevisFormComponent implements OnInit {
  private devisService = inject(DevisService);
  private clientService = inject(ClientService);
  private produitService = inject(ProduitService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  isEdit = false;
  devisId: number | null = null;
  loading = false;
  saving = false;

  clients: Client[] = [];
  produits: Produit[] = [];
  filteredProduits: Produit[] = [];
  produitSearch = '';

  form = {
    clientId: null as number | null,
    dateValidite: '',
    notes: '',
  };

  lignes: LigneDevis[] = [];
  displayedColumns = ['index', 'produit', 'quantite', 'prixUnitaire', 'montantLigne', 'actions'];

  ngOnInit(): void {
    this.loadClients();
    this.loadProduits();

    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.isEdit = true;
      this.devisId = +id;
      this.loadDevis(this.devisId);
    }
  }

  loadClients(): void {
    this.clientService.getClients().subscribe({
      next: (data) => this.clients = data,
      error: () => this.toastService.error('Erreur lors du chargement des clients'),
    });
  }

  loadProduits(): void {
    this.produitService.getProduits().subscribe({
      next: (data) => { this.produits = data; this.filteredProduits = data; },
      error: () => this.toastService.error('Erreur lors du chargement des produits'),
    });
  }

  loadDevis(id: number): void {
    this.loading = true;
    this.devisService.getDevis(id).subscribe({
      next: (devis) => {
        this.form.clientId = devis.clientId || null;
        this.form.dateValidite = devis.dateValidite || '';
        this.form.notes = devis.notes || '';
        this.lignes = devis.lignes || [];
        this.loading = false;
      },
      error: () => {
        this.toastService.error('Erreur lors du chargement du devis');
        this.loading = false;
        this.router.navigate(['/devis']);
      },
    });
  }

  filterProduits(): void {
    if (typeof this.produitSearch !== 'string') return;
    const search = this.produitSearch.trim().toLowerCase();
    if (!search) {
      this.filteredProduits = this.produits;
    } else {
      this.filteredProduits = this.produits.filter(p =>
        p.nom.toLowerCase().includes(search) ||
        (p.sku || '').toLowerCase().includes(search)
      );
    }
  }

  selectProduit(produit: Produit): void {
    const existing = this.lignes.find(l => l.produitId === produit.id);
    if (existing) {
      existing.quantite += 1;
      existing.montantLigne = existing.quantite * existing.prixUnitaire;
    } else {
      this.lignes = [...this.lignes, {
        produitId: produit.id,
        produitNom: produit.nom,
        quantite: 1,
        prixUnitaire: produit.prixUnitaire || 0,
        montantLigne: produit.prixUnitaire || 0,
      }];
    }
    this.produitSearch = '';
    this.filteredProduits = this.produits;
  }

  displayProduit(produit: Produit): string {
    return '';
  }

  updateLigne(ligne: LigneDevis): void {
    ligne.montantLigne = ligne.quantite * ligne.prixUnitaire;
  }

  incrementQty(ligne: LigneDevis): void {
    ligne.quantite += 1;
    this.updateLigne(ligne);
  }

  decrementQty(ligne: LigneDevis): void {
    if (ligne.quantite > 1) {
      ligne.quantite -= 1;
      this.updateLigne(ligne);
    }
  }

  removeLigne(index: number): void {
    this.lignes = this.lignes.filter((_, i) => i !== index);
  }

  get montantTotal(): number {
    return this.lignes.reduce((sum, l) => sum + l.montantLigne, 0);
  }

  get isFormValid(): boolean {
    return this.lignes.length > 0 && this.lignes.every(l => l.quantite > 0 && l.prixUnitaire >= 0);
  }

  getClientName(): string {
    if (!this.form.clientId) return 'Non spécifié';
    const client = this.clients.find(c => c.id === this.form.clientId);
    return client ? client.nom : '-';
  }

  getTotalQuantite(): number {
    return this.lignes.reduce((sum, l) => sum + l.quantite, 0);
  }

  saveBrouillon(): void {
    this.save();
  }

  private save(): void {
    if (!this.isFormValid) return;
    this.saving = true;

    const payload: any = {
      clientId: this.form.clientId,
      dateValidite: this.form.dateValidite || null,
      notes: this.form.notes,
      lignes: this.lignes.map(l => ({
        produitId: l.produitId,
        quantite: l.quantite,
        prixUnitaire: l.prixUnitaire,
      })),
    };

    const obs = this.isEdit
      ? this.devisService.updateDevis(this.devisId!, payload)
      : this.devisService.createDevis(payload);

    obs.subscribe({
      next: () => {
        this.toastService.success(this.isEdit ? 'Devis mis à jour' : 'Devis créé avec succès');
        this.router.navigate(['/devis']);
      },
      error: () => {
        this.toastService.error('Erreur lors de l\'enregistrement');
        this.saving = false;
      },
    });
  }
}
