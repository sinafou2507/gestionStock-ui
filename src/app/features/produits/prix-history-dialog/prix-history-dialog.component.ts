import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NgChartsModule } from 'ng2-charts';
import { Chart, registerables, ChartConfiguration } from 'chart.js';
import { ProduitService } from '../../../core/services/produit.service';
import { FcfaPipe } from '../../../shared/pipes/fcfa.pipe';
import { HistoriquePrix } from '../../../core/models';

Chart.register(...registerables);

export interface PrixHistoryDialogData {
  produitId: number;
  produitNom: string;
}

@Component({
  selector: 'app-prix-history-dialog',
  standalone: true,
  imports: [
    CommonModule, MatDialogModule, MatButtonModule, MatIconModule,
    MatTooltipModule, NgChartsModule, FcfaPipe
  ],
  templateUrl: './prix-history-dialog.component.html',
  styleUrl: './prix-history-dialog.component.scss'
})
export class PrixHistoryDialogComponent implements OnInit {
  private produitService = inject(ProduitService);
  dialogRef = inject(MatDialogRef<PrixHistoryDialogComponent>);
  data: PrixHistoryDialogData = inject(MAT_DIALOG_DATA);

  historique: HistoriquePrix[] = [];
  loading = true;

  chartData: ChartConfiguration<'line'>['data'] = { labels: [], datasets: [] };
  chartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: { beginAtZero: false },
    },
  };

  ngOnInit(): void {
    this.produitService.getHistoriquePrix(this.data.produitId).subscribe({
      next: (data) => {
        this.historique = data;
        this.buildChart(data);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  private buildChart(data: HistoriquePrix[]): void {
    if (data.length === 0) return;

    const reversed = [...data].reverse();
    const labels = reversed.map(h => new Date(h.dateChangement).toLocaleDateString('fr-FR'));
    const prices = reversed.map(h => h.nouveauPrix);

    // Add initial price as first point
    labels.unshift('Initial');
    prices.unshift(reversed[0].ancienPrix);

    this.chartData = {
      labels,
      datasets: [{
        data: prices,
        borderColor: '#667eea',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        fill: true,
        tension: 0.3,
        pointRadius: 4,
      }],
    };
  }
}
