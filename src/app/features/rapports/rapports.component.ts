import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);
import { RapportService } from '../../core/services/rapport.service';
import { TranslateService } from '../../core/services/translate.service';
import { ExportService, ExportColumn } from '../../core/services/export.service';
import { ToastService } from '../../core/services/toast.service';
import { FcfaPipe } from '../../shared/pipes/fcfa.pipe';
import { RapportData } from '../../core/models';

@Component({
  selector: 'app-rapports',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule, MatTableModule, MatTooltipModule, NgChartsModule, FcfaPipe],
  templateUrl: './rapports.component.html',
  styleUrl: './rapports.component.scss'
})
export class RapportsComponent implements OnInit {
  private rapportService = inject(RapportService);
  private exportService = inject(ExportService);
  private toastService = inject(ToastService);
  ts = inject(TranslateService);

  data: RapportData | null = null;
  topProduitsColumns = ['nom', 'totalVendu'];
  performanceColumns = ['nom', 'nbVentes', 'caEmploye'];

  // Chart configurations
  lineChartData: ChartConfiguration<'line'>['data'] = { labels: [], datasets: [] };
  lineChartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: true,
    aspectRatio: 2.2,
    plugins: {
      legend: { display: true, position: 'top', labels: { font: { family: 'Inter', size: 11 }, usePointStyle: true, padding: 10 } },
      tooltip: { backgroundColor: 'rgba(26, 26, 46, 0.9)', cornerRadius: 8, padding: 10, titleFont: { family: 'Inter', size: 12 }, bodyFont: { family: 'Inter', size: 12 } }
    },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.06)' }, ticks: { font: { family: 'Inter', size: 10 } } },
      x: { grid: { display: false }, ticks: { font: { family: 'Inter', size: 10 } } }
    }
  };

  doughnutChartData: ChartConfiguration<'doughnut'>['data'] = { labels: [], datasets: [] };
  doughnutChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: true,
    aspectRatio: 1.6,
    plugins: {
      legend: { position: 'bottom', labels: { font: { family: 'Inter', size: 11 }, padding: 10, usePointStyle: true } },
      tooltip: { backgroundColor: 'rgba(26, 26, 46, 0.9)', cornerRadius: 8, padding: 10 }
    }
  };

  barChartData: ChartConfiguration<'bar'>['data'] = { labels: [], datasets: [] };
  barChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: true,
    aspectRatio: 2.5,
    plugins: {
      legend: { display: true, position: 'top', labels: { font: { family: 'Inter', size: 11 }, usePointStyle: true, padding: 10 } },
      tooltip: { backgroundColor: 'rgba(26, 26, 46, 0.9)', cornerRadius: 8, padding: 10 }
    },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.06)' }, ticks: { font: { family: 'Inter', size: 10 } } },
      x: { grid: { display: false }, ticks: { font: { family: 'Inter', size: 10 } } }
    }
  };

  ngOnInit(): void {
    this.rapportService.getRapports().subscribe({
      next: (data) => {
        this.data = data;
        this.setupCharts(data);
      },
    });
  }

  private setupCharts(data: RapportData): void {
    // Line chart - Weekly revenue
    this.lineChartData = {
      labels: data.caEvolutionLabels,
      datasets: [{
        data: data.caEvolutionData,
        label: 'CA Hebdomadaire',
        borderColor: '#667eea',
        backgroundColor: 'rgba(102, 126, 234, 0.12)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#667eea',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
      }]
    };

    // Doughnut chart - Top products
    if (data.topProduits.length > 0) {
      const colors = ['#667eea', '#764ba2', '#38a169', '#d69e2e', '#e53e3e'];
      this.doughnutChartData = {
        labels: data.topProduits.map(p => p.nom),
        datasets: [{
          data: data.topProduits.map(p => p.totalVendu),
          backgroundColor: colors,
          borderWidth: 3,
          borderColor: '#ffffff',
          hoverOffset: 8,
        }]
      };
    }

    // Bar chart - Employee performance
    if (data.performanceEmployes.length > 0) {
      this.barChartData = {
        labels: data.performanceEmployes.map(e => e.nom),
        datasets: [{
          data: data.performanceEmployes.map(e => e.caEmploye),
          label: 'Chiffre d\'affaires',
          backgroundColor: 'rgba(102, 126, 234, 0.8)',
          borderColor: '#667eea',
          borderWidth: 1,
          borderRadius: 6,
          hoverBackgroundColor: '#667eea',
        }]
      };
    }
  }

  formatFcfa(value: number): string {
    if (!value) return '0 FCFA';
    return Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA';
  }

  exportRapport(): void {
    if (!this.data) return;
    const columns: ExportColumn[] = [
      { key: 'label', label: 'Indicateur' },
      { key: 'value', label: 'Valeur' },
    ];
    const rows = [
      { label: 'Ventes Brutes (30j)', value: this.formatFcfa(this.data.ventesBrutes) },
      { label: 'Retours Clients', value: this.formatFcfa(this.data.retoursClients) },
      { label: 'CA Net (30j)', value: this.formatFcfa(this.data.caNet) },
    ];
    if (this.data.topProduits.length > 0) {
      rows.push({ label: '', value: '' });
      rows.push({ label: '--- Top Produits ---', value: '' });
      this.data.topProduits.forEach(p => {
        rows.push({ label: p.nom, value: p.totalVendu.toString() + ' unites' });
      });
    }
    this.exportService.exportToCsv('rapport', rows, columns);
    this.toastService.success('Rapport exporte en CSV');
  }

  async exportPdf(): Promise<void> {
    if (!this.data) return;
    const columns: ExportColumn[] = [
      { key: 'label', label: 'Indicateur' },
      { key: 'value', label: 'Valeur' },
    ];
    const rows = [
      { label: 'Ventes Brutes (30j)', value: this.formatFcfa(this.data.ventesBrutes) },
      { label: 'Retours Clients', value: this.formatFcfa(this.data.retoursClients) },
      { label: 'CA Net (30j)', value: this.formatFcfa(this.data.caNet) },
    ];
    if (this.data.topProduits.length > 0) {
      rows.push({ label: '', value: '' });
      rows.push({ label: '--- Top Produits ---', value: '' });
      this.data.topProduits.forEach(p => {
        rows.push({ label: p.nom, value: p.totalVendu.toString() + ' unites' });
      });
    }
    if (this.data.performanceEmployes.length > 0) {
      rows.push({ label: '', value: '' });
      rows.push({ label: '--- Performance Employes ---', value: '' });
      this.data.performanceEmployes.forEach(e => {
        rows.push({ label: e.nom, value: `${e.nbVentes} ventes - ${this.formatFcfa(e.caEmploye)}` });
      });
    }
    await this.exportService.exportToPdf('Rapport GestionStock', rows, columns);
    this.toastService.success('Rapport PDF telecharge');
  }
}
