import { Component, inject, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from './core/services/auth.service';
import { AlerteService } from './core/services/alerte.service';
import { ThemeService } from './core/services/theme.service';
import { NotificationService } from './core/services/notification.service';
import { SidebarComponent } from './shared/components/sidebar/sidebar.component';
import { ToastContainerComponent } from './shared/components/toast-container/toast-container.component';
import { GlobalSearchComponent } from './shared/components/global-search/global-search.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent, ToastContainerComponent, GlobalSearchComponent],
  template: `
    <app-toast-container />
    @if (authService.isLoggedIn()) {
      @if (!isMobileRoute) {
        <app-sidebar [alerteCount]="notificationService.alerteCount()" (collapsedChange)="sidebarCollapsed = $event" />
      }

      <!-- Print Header (visible only when printing) -->
      @if (!isMobileRoute) {
      <div class="print-header">
        <div class="print-header-left">
          <img src="assets/images/logo.jpeg" alt="Logo" class="print-logo">
        </div>
        <div class="print-header-center">
          <h1 class="print-company-name">MAHAMANE MULTI SERVICES</h1>
          <p class="print-slogan">Votre Satisfaction, Notre Priorité !</p>
        </div>
        <div class="print-header-right">
          <p class="print-date">{{ printDate }}</p>
        </div>
      </div>
      <div class="print-header-line"></div>
      }

      <main class="main-content" [class.sidebar-collapsed]="sidebarCollapsed" [class.no-sidebar]="isMobileRoute">
        <router-outlet />
      </main>

      @if (!isMobileRoute) {
      <!-- Print Footer (visible only when printing) -->
      <div class="print-footer">
        <div class="print-footer-line"></div>
        <div class="print-footer-content">
          <span class="print-footer-left">MAHAMANE MULTI SERVICES — Votre Satisfaction, Notre Priorité !</span>
          <span class="print-footer-center">Tel: +227 00 00 00 00 | Email: contact&#64;mahamane-ms.com</span>
          <span class="print-footer-right">Page <span class="print-page-number"></span></span>
        </div>
      </div>

      <app-global-search [(open)]="searchOpen" />
      }
    } @else {
      <router-outlet />
    }
  `,
  styles: [``]
})
export class AppComponent implements OnInit {
  authService = inject(AuthService);
  private themeService = inject(ThemeService);
  private router = inject(Router);
  notificationService = inject(NotificationService);
  searchOpen = false;
  sidebarCollapsed = false;
  isMobileRoute = false;

  get printDate(): string {
    return new Date().toLocaleDateString('fr-FR', {
      day: '2-digit', month: 'long', year: 'numeric'
    });
  }

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.notificationService.startPolling();
    }
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe((e: any) => {
      this.isMobileRoute = this.isMobile(e.urlAfterRedirects);
    });
    this.isMobileRoute = this.isMobile(this.router.url);
  }

  private isMobile(url: string): boolean {
    return url.startsWith('/mobile-scan') || url.startsWith('/qr-test');
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
      event.preventDefault();
      this.searchOpen = true;
    }
  }
}
