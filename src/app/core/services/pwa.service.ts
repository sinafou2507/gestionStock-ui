import { Injectable, ApplicationRef, inject } from '@angular/core';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { filter, first } from 'rxjs';
import { concat, interval } from 'rxjs';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class PwaService {
  private swUpdate?: SwUpdate;
  private toastService = inject(ToastService);

  constructor() {
    try {
      this.swUpdate = inject(SwUpdate);
    } catch {
      // Service worker not available
    }
  }

  init(): void {
    if (!this.swUpdate?.isEnabled) return;

    // Check for updates
    this.swUpdate.versionUpdates.pipe(
      filter((evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY')
    ).subscribe(() => {
      this.toastService.info('Nouvelle version disponible. Rechargez la page.');
    });

    // Check periodically (every 6 hours)
    interval(6 * 60 * 60 * 1000).subscribe(() => {
      this.swUpdate?.checkForUpdate();
    });
  }

  promptInstall(): void {
    const deferredPrompt = (window as any).__pwaInstallPrompt;
    if (deferredPrompt) {
      deferredPrompt.prompt();
    }
  }
}
