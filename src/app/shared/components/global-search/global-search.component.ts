import { Component, inject, model, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SearchService, SearchResult } from '../../../core/services/search.service';

@Component({
  selector: 'app-global-search',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './global-search.component.html',
  styleUrl: './global-search.component.scss'
})
export class GlobalSearchComponent implements AfterViewInit {
  private searchService = inject(SearchService);
  private router = inject(Router);

  open = model<boolean>(false);
  query = '';
  results: SearchResult[] = [];

  @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;

  ngAfterViewInit(): void {}

  onOpen(): void {
    setTimeout(() => this.searchInput?.nativeElement?.focus(), 100);
  }

  search(): void {
    if (this.query.length < 2) {
      this.results = [];
      return;
    }
    this.searchService.search(this.query).subscribe({
      next: (results) => this.results = results,
    });
  }

  navigate(result: SearchResult): void {
    this.router.navigate([result.route]);
    this.close();
  }

  close(): void {
    this.open.set(false);
    this.query = '';
    this.results = [];
  }

  onOverlayClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('search-overlay')) {
      this.close();
    }
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.close();
    }
  }
}
