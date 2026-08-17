import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import * as QRCode from 'qrcode';
import { CaisseService } from '../../core/services/caisse.service';

interface LotQr {
  id: number;
  reference: string;
  produitNom: string;
  dateLotFormatted: string;
  prixUnitaire: number;
  quantiteRestante: number;
  qrDataUrl: string;
}

@Component({
  selector: 'app-qr-test',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './qr-test.component.html',
  styleUrl: './qr-test.component.scss',
})
export class QrTestComponent implements OnInit {
  private caisseService = inject(CaisseService);
  private router = inject(Router);

  lots = signal<LotQr[]>([]);
  loading = signal(true);
  selected = signal<LotQr | null>(null);

  ngOnInit(): void {
    this.caisseService.getLots().subscribe({
      next: async (lots) => {
        const withQr: LotQr[] = await Promise.all(
          lots.map(async (l: any) => ({
            ...l,
            qrDataUrl: await QRCode.toDataURL(l.reference, {
              width: 220,
              margin: 2,
              color: { dark: '#1e293b', light: '#f8fafc' },
              errorCorrectionLevel: 'M',
            }),
          })),
        );
        this.lots.set(withQr);
        this.loading.set(false);
        if (withQr.length > 0) this.selected.set(withQr[0]);
      },
      error: () => this.loading.set(false),
    });
  }

  select(lot: LotQr): void {
    this.selected.set(lot);
  }

  ouvrirCaisse(): void {
    this.router.navigate(['/mobile-scan']);
  }
}
