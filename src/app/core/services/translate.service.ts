import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class TranslateService {
  currentLang = signal<string>(this.loadLang());
  private translations = signal<Record<string, string>>({});

  constructor(private http: HttpClient) {
    this.loadTranslations(this.currentLang());
  }

  setLang(lang: string): void {
    this.currentLang.set(lang);
    localStorage.setItem('lang', lang);
    this.loadTranslations(lang);
  }

  t(key: string): string {
    return this.translations()[key] || key;
  }

  private loadTranslations(lang: string): void {
    this.http.get<Record<string, string>>(`/assets/i18n/${lang}.json`).subscribe({
      next: (data) => {
        this.translations.set(data);
      },
      error: () => {
        if (lang !== 'fr') {
          this.loadTranslations('fr');
        }
      }
    });
  }

  private loadLang(): string {
    return localStorage.getItem('lang') || 'fr';
  }
}
