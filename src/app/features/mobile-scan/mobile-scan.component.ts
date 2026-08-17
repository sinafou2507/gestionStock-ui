import { Component, OnInit, OnDestroy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Html5Qrcode } from 'html5-qrcode';
import { CaisseService } from '../../core/services/caisse.service';
import { CaisseSession, Lot, ModePaiement, ScanResult } from '../../core/models';

interface LignePanier {
  lot: Lot;
  produitId: number;
  produitNom: string;
  prixUnitaire: number;
  quantite: number;
}

@Component({
  selector: 'app-mobile-scan',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mobile-scan.component.html',
  styleUrl: './mobile-scan.component.scss',
})
export class MobileScanComponent implements OnInit, OnDestroy {
  private caisseService = inject(CaisseService);
  private router = inject(Router);
  private scanner: Html5Qrcode | null = null;
  private beepAudio: HTMLAudioElement | null = null;
  private lastScanned = '';

  // ─── State ──────────────────────────────────────────────────────────────
  session = signal<CaisseSession | null>(null);
  panier = signal<LignePanier[]>([]);
  scannerActif = signal(false);
  modeOnglet = signal<'panier' | 'caisse'>('caisse');
  modePaiement = signal<ModePaiement>('especes');
  montantRecu = signal(0);

  // Dialogs
  dialogOuverture = signal(false);
  dialogFermeture = signal(false);
  dialogConfirmation = signal(false);
  dialogResultat = signal<{ reference: string; montantTotal: number; montantRendu: number } | null>(null);
  rapportCloture = signal<{ date: Date; nbVentes: number; totalVentes: number; montantFinal: number; ecart: number } | null>(null);

  montantCaisseInput = signal(0);
  dernierSoldeDate = signal<string | null>(null);
  loadingFermeture = signal(false);
  codeManuel = '';

  // Feedback
  loadingScan = signal(false);
  loadingVente = signal(false);
  scanError = signal('');
  scanSuccess = signal('');

  // ─── Computed ────────────────────────────────────────────────────────────
  total = computed(() => this.panier().reduce((s, l) => s + l.prixUnitaire * l.quantite, 0));
  nbArticles = computed(() => this.panier().reduce((s, l) => s + l.quantite, 0));
  modePaiementLabel = computed(() =>
    this.MODES_PAIEMENT.find(m => m.key === this.modePaiement())?.label ?? this.modePaiement()
  );

  ecartPreview = computed(() => {
    const s = this.session();
    if (!s) return 0;
    const theorique = s.montantInitial + s.totalVentes;
    return this.montantCaisseInput() - theorique;
  });

  montantRenduPreview = computed(() => {
    if (this.modePaiement() !== 'especes') return 0;
    return Math.max(0, this.montantRecu() - this.total());
  });

  readonly MODES_PAIEMENT: { key: ModePaiement; label: string; icon: string; color: string }[] = [
    { key: 'especes', label: 'Espèces', icon: '💵', color: '#22c55e' },
    { key: 'orange_money', label: 'Orange Money', icon: '🟠', color: '#f97316' },
    { key: 'wave', label: 'Wave', icon: '🌊', color: '#06b6d4' },
    { key: 'mtn', label: 'MTN', icon: '🟡', color: '#eab308' },
  ];

  // ─── Lifecycle ───────────────────────────────────────────────────────────
  ngOnInit(): void {
    this.initBeep();
    this.loadSession();
  }

  ngOnDestroy(): void {
    this.stopScanner();
  }

  // ─── Session ─────────────────────────────────────────────────────────────
  loadSession(): void {
    this.caisseService.getSessionActive().subscribe({
      next: ({ session }) => {
        if (session) {
          this.session.set(session);
        } else {
          this.autoOuvrirCaisse();
        }
      },
      error: () => this.autoOuvrirCaisse(),
    });
  }

  private autoOuvrirCaisse(): void {
    this.caisseService.ouvrir(0).subscribe({
      next: ({ session }) => this.session.set(session),
    });
  }

  ouvrirCaisse(): void {
    this.caisseService.ouvrir(this.montantCaisseInput()).subscribe({
      next: ({ session }) => {
        this.session.set(session);
        this.dialogOuverture.set(false);
      },
    });
  }

  fermerCaisse(): void {
    this.loadingFermeture.set(true);
    const s = this.session();
    this.caisseService.fermer(this.montantCaisseInput()).subscribe({
      next: (res) => {
        this.loadingFermeture.set(false);
        this.dialogFermeture.set(false);
        this.session.set(null);
        this.rapportCloture.set({
          date: new Date(),
          nbVentes: s?.nbVentes ?? 0,
          totalVentes: s?.totalVentes ?? 0,
          montantFinal: this.montantCaisseInput(),
          ecart: res.ecart,
        });
      },
      error: () => this.loadingFermeture.set(false),
    });
  }

  // ─── Scanner ─────────────────────────────────────────────────────────────
  toggleScanner(): void {
    if (this.scannerActif()) {
      this.stopScanner();
    } else {
      this.startScanner();
    }
  }

  startScanner(): void {
    this.scannerActif.set(true);
    this.scanError.set('');
    setTimeout(() => {
      this.scanner = new Html5Qrcode('qr-reader');
      this.scanner
        .start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 260, height: 110 } },
          (text) => this.onScan(text),
          () => {},
        )
        .catch(() => {
          // Fallback to any camera if rear not available
          this.scanner?.start(
            { facingMode: 'user' },
            { fps: 10, qrbox: { width: 260, height: 110 } },
            (text) => this.onScan(text),
            () => {},
          ).catch((err) => {
            this.scannerActif.set(false);
            this.scanError.set('Impossible d\'accéder à la caméra : ' + err);
          });
        });
    }, 80);
  }

  stopScanner(): void {
    if (this.scanner) {
      this.scanner.stop().then(() => this.scanner?.clear()).catch(() => {});
      this.scanner = null;
    }
    this.scannerActif.set(false);
  }

  onScan(raw: string): void {
    const code = raw.trim().toUpperCase();
    if (code === this.lastScanned) return;
    this.lastScanned = code;
    this.loadingScan.set(true);
    this.scanError.set('');

    this.caisseService.scanLot(code).subscribe({
      next: (result: ScanResult) => {
        this.loadingScan.set(false);
        this.playBeep();
        this.addToCart(result);
        this.scanSuccess.set(`✓ ${result.produit.nom} — Lot ${result.lot.dateLotFormatted}`);
        setTimeout(() => this.scanSuccess.set(''), 2500);
        setTimeout(() => (this.lastScanned = ''), 2000);
      },
      error: (err) => {
        this.loadingScan.set(false);
        const msg = err?.error?.error || 'Code non reconnu';
        this.scanError.set(msg);
        setTimeout(() => this.scanError.set(''), 3000);
        setTimeout(() => (this.lastScanned = ''), 1500);
      },
    });
  }

  private addToCart(result: ScanResult): void {
    const existing = this.panier().find((l) => l.lot.id === result.lot.id);
    if (existing) {
      this.panier.update((items) =>
        items.map((l) => (l.lot.id === result.lot.id ? { ...l, quantite: l.quantite + 1 } : l)),
      );
    } else {
      this.panier.update((items) => [
        ...items,
        {
          lot: result.lot,
          produitId: result.produit.id,
          produitNom: result.produit.nom,
          prixUnitaire: result.produit.prixUnitaire,
          quantite: 1,
        },
      ]);
    }
    // Switch to panier tab on mobile
    this.modeOnglet.set('panier');
  }

  // ─── Panier ──────────────────────────────────────────────────────────────
  incrementer(idx: number): void {
    this.panier.update((items) => items.map((l, i) => (i === idx ? { ...l, quantite: l.quantite + 1 } : l)));
  }

  decrementer(idx: number): void {
    const q = this.panier()[idx].quantite;
    if (q <= 1) this.supprimer(idx);
    else this.panier.update((items) => items.map((l, i) => (i === idx ? { ...l, quantite: l.quantite - 1 } : l)));
  }

  supprimer(idx: number): void {
    this.panier.update((items) => items.filter((_, i) => i !== idx));
  }

  viderPanier(): void {
    this.panier.set([]);
  }

  // ─── Vente ───────────────────────────────────────────────────────────────
  confirmerVente(): void {
    if (this.panier().length === 0 || this.loadingVente()) return;
    this.loadingVente.set(true);
    this.stopScanner();

    this.caisseService
      .validerVente({
        sessionId: this.session()?.id ?? null,
        panier: this.panier().map((l) => ({ lotId: l.lot.id, quantite: l.quantite, prixUnitaire: l.prixUnitaire })),
        modePaiement: this.modePaiement(),
        montantRecu: this.montantRecu(),
      })
      .subscribe({
        next: (res) => {
          this.loadingVente.set(false);
          this.dialogConfirmation.set(false);
          this.dialogResultat.set({ reference: res.reference, montantTotal: res.montantTotal, montantRendu: res.montantRendu });
          this.panier.set([]);
          this.montantRecu.set(0);
          // Refresh session
          this.loadSession();
        },
        error: (err) => {
          this.loadingVente.set(false);
          this.scanError.set(err?.error?.message || 'Erreur lors de la vente');
        },
      });
  }

  // ─── Utils ───────────────────────────────────────────────────────────────
  private initBeep(): void {
    // Generate a short beep via Web Audio API
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.sin((2 * Math.PI * 880 * i) / ctx.sampleRate) * Math.exp(-3 * i / data.length);
    }
    const blob = new Blob([this.encodeWav(buf)], { type: 'audio/wav' });
    this.beepAudio = new Audio(URL.createObjectURL(blob));
  }

  private playBeep(): void {
    try {
      if (this.beepAudio) {
        this.beepAudio.currentTime = 0;
        this.beepAudio.play().catch(() => {});
      }
    } catch {}
  }

  private encodeWav(buffer: AudioBuffer): ArrayBuffer {
    const numChannels = 1;
    const sampleRate = buffer.sampleRate;
    const samples = buffer.getChannelData(0);
    const len = samples.length;
    const ab = new ArrayBuffer(44 + len * 2);
    const view = new DataView(ab);
    const writeStr = (o: number, s: string) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)); };
    writeStr(0, 'RIFF'); view.setUint32(4, 36 + len * 2, true);
    writeStr(8, 'WAVE'); writeStr(12, 'fmt ');
    view.setUint32(16, 16, true); view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true); view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true); view.setUint16(32, 2, true);
    view.setUint16(34, 16, true); writeStr(36, 'data');
    view.setUint32(40, len * 2, true);
    let offset = 44;
    for (const s of samples) {
      view.setInt16(offset, Math.max(-1, Math.min(1, s)) * 0x7fff, true);
      offset += 2;
    }
    return ab;
  }

  saisirManuellement(): void {
    const code = this.codeManuel.trim();
    if (!code) return;
    this.codeManuel = '';
    this.onScan(code);
  }

  retourDashboard(): void {
    this.stopScanner();
    this.router.navigate(['/dashboard']);
  }
}
