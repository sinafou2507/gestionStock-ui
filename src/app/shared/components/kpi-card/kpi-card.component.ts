import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatCardModule, MatTooltipModule],
  templateUrl: './kpi-card.component.html',
  styleUrl: './kpi-card.component.scss'
})
export class KpiCardComponent {
  icon = input<string>('');
  label = input<string>('');
  value = input<string>('');
  color = input<string>('#667eea');
  tooltip = input<string>('');
  trend = input<number | null>(null);
  trendDirection = input<'up' | 'down' | 'neutral'>('neutral');
}
