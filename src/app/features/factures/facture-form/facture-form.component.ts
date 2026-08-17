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
import { FactureService } from '../../../core/services/facture.service';
import { ClientService } from '../../../core/services/client.service';
import { ProduitService } from '../../../core/services/produit.service';
import { ToastService } from '../../../core/services/toast.service';
import { Client, Facture, LigneFacture, Produit } from '../../../core/models';
import { FcfaPipe } from '../../../shared/pipes/fcfa.pipe';

@Component({
  selector: 'app-facture-form',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterModule, MatButtonModule, MatIconModule,
    MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatTableModule, MatTooltipModule, MatAutocompleteModule, FcfaPipe
  ],
  templateUrl: './facture-form.component.html',
  styleUrl: './facture-form.component.scss'
})
export class FactureFormComponent implements OnInit {
  private factureService = inject(FactureService);
  private clientService = inject(ClientService);
  private produitService = inject(ProduitService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  isEdit = false;
  factureId: number | null = null;
  loading = false;
  saving = false;

  clients: Client[] = [];
  produits: Produit[] = [];
  filteredProduits: Produit[] = [];
  produitSearch = '';

  form = {
    clientId: null as number | null,
    notes: '',
  };

  lignes: LigneFacture[] = [];
  displayedColumns = ['index', 'produit', 'quantite', 'prixUnitaire', 'montantLigne', 'actions'];

  ngOnInit(): void {
    this.loadClients();
    this.loadProduits();

    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.isEdit = true;
      this.factureId = +id;
      this.loadFacture(this.factureId);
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
      next: (data) => {
        this.produits = data;
        this.filteredProduits = data;
      },
      error: () => this.toastService.error('Erreur lors du chargement des produits'),
    });
  }

  loadFacture(id: number): void {
    this.loading = true;
    this.factureService.getFacture(id).subscribe({
      next: (facture) => {
        this.form.clientId = facture.clientId || null;
        this.form.notes = facture.notes || '';
        this.lignes = facture.lignes || [];
        this.loading = false;
      },
      error: () => {
        this.toastService.error('Erreur lors du chargement de la facture');
        this.loading = false;
        this.router.navigate(['/factures']);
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

  updateLigne(ligne: LigneFacture): void {
    ligne.montantLigne = ligne.quantite * ligne.prixUnitaire;
  }

  incrementQty(ligne: LigneFacture): void {
    ligne.quantite += 1;
    this.updateLigne(ligne);
  }

  decrementQty(ligne: LigneFacture): void {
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
    if (!this.form.clientId) return 'Vente au comptoir';
    const client = this.clients.find(c => c.id === this.form.clientId);
    return client ? client.nom : '-';
  }

  getTotalQuantite(): number {
    return this.lignes.reduce((sum, l) => sum + l.quantite, 0);
  }

  saveBrouillon(): void {
    this.save('brouillon');
  }

  saveAndValidate(): void {
    this.save('validee');
  }

  private save(statut: string): void {
    if (!this.isFormValid) return;
    this.saving = true;

    const payload: any = {
      clientId: this.form.clientId,
      notes: this.form.notes,
      statut,
      lignes: this.lignes.map(l => ({
        produitId: l.produitId,
        quantite: l.quantite,
        prixUnitaire: l.prixUnitaire,
      })),
    };

    const obs = this.isEdit
      ? this.factureService.updateFacture(this.factureId!, payload)
      : this.factureService.createFacture(payload);

    obs.subscribe({
      next: () => {
        this.toastService.success(this.isEdit ? 'Facture mise à jour' : 'Facture créée avec succès');
        this.router.navigate(['/factures']);
      },
      error: () => {
        this.toastService.error('Erreur lors de l\'enregistrement');
        this.saving = false;
      },
    });
  }
}
