import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, Chart, registerables } from 'chart.js';
Chart.register(...registerables);
import { KpiCardComponent } from '../../shared/components/kpi-card/kpi-card.component';
import { FcfaPipe } from '../../shared/pipes/fcfa.pipe';
import { DashboardService } from '../../core/services/dashboard.service';
import { AuthService } from '../../core/services/auth.service';
import { TranslateService } from '../../core/services/translate.service';
import { DashboardData } from '../../core/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterLink, MatCardModule, MatIconModule,
    MatButtonModule, MatButtonToggleModule, MatTableModule, MatTooltipModule,
    MatFormFieldModule, MatInputModule, MatSlideToggleModule,
    NgChartsModule, KpiCardComponent, FcfaPipe
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  authService = inject(AuthService);
  ts = inject(TranslateService);

  data: DashboardData | null = null;
  loading = true;
  displayedColumns = ['produit', 'utilisateur', 'type', 'quantite', 'valeur', 'date'];

  // Period controls
  selectedPreset = '30j';
  customFrom = '';
  customTo = '';
  compareEnabled = false;

  // Line chart - CA evolution
  lineChartData: ChartConfiguration<'line'>['data'] = { labels: [], datasets: [] };
  lineChartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { backgroundColor: 'rgba(26,26,46,0.9)', cornerRadius: 6, padding: 8 }
    },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { font: { size: 10 } } },
      x: { grid: { display: false }, ticks: { font: { size: 10 } } }
    }
  };

  // Doughnut - stock distribution
  doughnutChartData: ChartConfiguration<'doughnut'>['data'] = { labels: [], datasets: [] };
  doughnutChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'right', labels: { font: { size: 11 }, padding: 8, usePointStyle: true } },
      tooltip: { backgroundColor: 'rgba(26,26,46,0.9)', cornerRadius: 6, padding: 8 }
    }
  };

  // Pie chart - categories
  pieChartData: ChartConfiguration<'pie'>['data'] = { labels: [], datasets: [] };
  pieChartOptions: ChartConfiguration<'pie'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'right', labels: { font: { size: 11 }, padding: 8, usePointStyle: true } },
    }
  };

  // Bar chart - mouvements par type
  barChartData: ChartConfiguration<'bar'>['data'] = { labels: [], datasets: [] };
  barChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: { beginAtZero: true },
      x: { grid: { display: false } }
    }
  };

  // Stock value line chart
  stockValueChartData: ChartConfiguration<'line'>['data'] = { labels: [], datasets: [] };

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    const { from, to } = this.getDateRange();
    this.dashboardService.getDashboard(from, to, this.compareEnabled).subscribe({
      next: (data) => {
        this.data = data;
        this.loading = false;
        this.setupCharts(data);
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  onPresetChange(): void {
    if (this.selectedPreset !== 'custom') {
      this.loadDashboard();
    }
  }

  onCustomDateChange(): void {
    if (this.customFrom && this.customTo) {
      this.selectedPreset = 'custom';
      this.loadDashboard();
    }
  }

  onCompareToggle(): void {
    this.loadDashboard();
  }

  private getDateRange(): { from?: string; to?: string } {
    if (this.selectedPreset === 'custom' && this.customFrom && this.customTo) {
      return { from: this.customFrom, to: this.customTo };
    }

    const now = new Date();
    const to = now.toISOString().split('T')[0];
    let from: string;

    switch (this.selectedPreset) {
      case '7j':
        from = new Date(now.getTime() - 7 * 86400000).toISOString().split('T')[0];
        break;
      case '90j':
        from = new Date(now.getTime() - 90 * 86400000).toISOString().split('T')[0];
        break;
      case '30j':
      default:
        from = new Date(now.getTime() - 30 * 86400000).toISOString().split('T')[0];
        break;
    }

    return { from, to };
  }

  private setupCharts(data: DashboardData): void {
    // CA Evolution line chart
    if (data.caEvolution7j?.length) {
      this.lineChartData = {
        labels: data.caEvolution7j.map(d => {
          const date = new Date(d.date);
          return date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' });
        }),
        datasets: [{
          data: data.caEvolution7j.map(d => d.ca),
          borderColor: '#667eea',
          backgroundColor: 'rgba(102, 126, 234, 0.1)',
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#667eea',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 3,
        }]
      };
    }

    // Stock distribution doughnut
    if (data.stockDistribution?.length) {
      const colors = ['#667eea', '#764ba2', '#38a169', '#d69e2e', '#e53e3e', '#3182ce', '#805ad5', '#dd6b20'];
      this.doughnutChartData = {
        labels: data.stockDistribution.map(d => d.nom),
        datasets: [{
          data: data.stockDistribution.map(d => d.quantiteStock),
          backgroundColor: colors.slice(0, data.stockDistribution.length),
          borderWidth: 2,
          borderColor: '#fff',
          hoverOffset: 6,
        }]
      };
    }

    // Categories pie chart
    if (data.statsParCategorie?.length) {
      const catColors = ['#667eea', '#38a169', '#d69e2e', '#e53e3e', '#805ad5', '#3182ce', '#dd6b20', '#764ba2'];
      this.pieChartData = {
        labels: data.statsParCategorie.map(s => s.categorie),
        datasets: [{
          data: data.statsParCategorie.map(s => s.valeur),
          backgroundColor: catColors.slice(0, data.statsParCategorie.length),
          borderWidth: 2,
          borderColor: '#fff',
        }]
      };
    }

    // Mouvements par type bar chart
    if (data.mouvementsParType) {
      this.barChartData = {
        labels: ['Entrées', 'Sorties'],
        datasets: [{
          data: [data.mouvementsParType.entree.quantite, data.mouvementsParType.sortie.quantite],
          backgroundColor: ['#38a169', '#e53e3e'],
          borderRadius: 4,
        }]
      };
    }

    // Stock value evolution
    if (data.stockValueEvolution?.length) {
      this.stockValueChartData = {
        labels: data.stockValueEvolution.map(p => {
          const date = new Date(p.date);
          return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
        }),
        datasets: [{
          data: data.stockValueEvolution.map(p => p.valeur),
          borderColor: '#38a169',
          backgroundColor: 'rgba(56, 161, 105, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 2,
        }]
      };
    }
  }

  formatFcfa(value: number): string {
    if (!value) return '0 FCFA';
    return Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA';
  }

  getDeltaClass(value: number): string {
    return value >= 0 ? 'delta-positive' : 'delta-negative';
  }

  getDeltaIcon(value: number): string {
    return value >= 0 ? 'trending_up' : 'trending_down';
  }
}
