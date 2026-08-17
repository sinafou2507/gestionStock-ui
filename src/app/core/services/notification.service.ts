import { Injectable, signal, OnDestroy, inject } from '@angular/core';
import { Subscription, interval, switchMap } from 'rxjs';
import { AlerteService } from './alerte.service';

@Injectable({ providedIn: 'root' })
export class NotificationService implements OnDestroy {
  private alerteService = inject(AlerteService);
  private pollSub?: Subscription;

  alerteCount = signal(0);

  startPolling(): void {
    this.refresh();
    this.pollSub = interval(30000).pipe(
      switchMap(() => this.alerteService.getAlertes())
    ).subscribe({
      next: (alertes) => this.alerteCount.set(alertes.length),
      error: () => {}
    });
  }

  refresh(): void {
    this.alerteService.getAlertes().subscribe({
      next: (alertes) => this.alerteCount.set(alertes.length),
      error: () => {}
    });
  }

  ngOnDestroy(): void {
    this.pollSub?.unsubscribe();
  }
}
