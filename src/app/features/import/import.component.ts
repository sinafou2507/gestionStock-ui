import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ImportService } from '../../core/services/import.service';
import { TranslateService } from '../../core/services/translate.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

interface ImportResult {
  created: number;
  updated: number;
  errors: { line: number; message: string }[];
}

@Component({
  selector: 'app-import',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatButtonModule, MatButtonToggleModule,
    MatIconModule, MatCardModule, MatTableModule, MatTooltipModule
  ],
  templateUrl: './import.component.html',
  styleUrl: './import.component.scss'
})
export class ImportComponent {
  private importService = inject(ImportService);
  private toastService = inject(ToastService);
  authService = inject(AuthService);
  ts = inject(TranslateService);

  importType: 'produits' | 'mouvements' = 'produits';
  csvContent = '';
  fileName = '';
  previewHeaders: string[] = [];
  previewRows: string[][] = [];
  uploading = false;
  result: ImportResult | null = null;
  dragOver = false;

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.readFile(input.files[0]);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dragOver = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dragOver = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dragOver = false;
    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      this.readFile(event.dataTransfer.files[0]);
    }
  }

  private readFile(file: File): void {
    if (!file.name.endsWith('.csv')) {
      this.toastService.error('Veuillez selectionner un fichier CSV');
      return;
    }
    this.fileName = file.name;
    this.result = null;
    const reader = new FileReader();
    reader.onload = () => {
      this.csvContent = reader.result as string;
      this.parsePreview();
    };
    reader.onerror = () => {
      this.toastService.error('Erreur lors de la lecture du fichier');
    };
    reader.readAsText(file);
  }

  private parsePreview(): void {
    const lines = this.csvContent.split('\n').filter(l => l.trim());
    if (lines.length === 0) {
      this.previewHeaders = [];
      this.previewRows = [];
      return;
    }
    this.previewHeaders = lines[0].split(';').map(h => h.trim());
    this.previewRows = lines.slice(1, 6).map(line =>
      line.split(';').map(cell => cell.trim())
    );
  }

  upload(): void {
    if (!this.csvContent) {
      this.toastService.error('Aucun fichier selectionne');
      return;
    }
    this.uploading = true;
    this.result = null;
    const obs = this.importType === 'produits'
      ? this.importService.importProduits(this.csvContent)
      : this.importService.importMouvements(this.csvContent);

    obs.subscribe({
      next: (data) => {
        this.result = data;
        this.uploading = false;
        const total = (data.created || 0) + (data.updated || 0);
        this.toastService.success(`Import termine : ${total} element(s) traite(s)`);
      },
      error: () => {
        this.toastService.error('Erreur lors de l\'import');
        this.uploading = false;
      },
    });
  }

  downloadTemplate(): void {
    this.importService.getTemplate(this.importType).subscribe({
      next: (csv) => {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `template_${this.importType}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        this.toastService.success('Template telecharge');
      },
      error: () => {
        this.toastService.error('Erreur lors du telechargement du template');
      },
    });
  }

  reset(): void {
    this.csvContent = '';
    this.fileName = '';
    this.previewHeaders = [];
    this.previewRows = [];
    this.result = null;
  }
}
