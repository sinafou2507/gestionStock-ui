import { Component, inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmDialogData {
  title: string;
  message: string;
  icon?: string;
  color?: 'primary' | 'warn' | 'accent' | 'success';
  confirmText?: string;
  cancelText?: string;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="confirm-dialog">
      <div class="confirm-icon-wrapper" [class]="'icon-' + (data.color || 'warn')">
        <mat-icon>{{ data.icon || 'help_outline' }}</mat-icon>
      </div>
      <h2 class="confirm-title">{{ data.title }}</h2>
      <p class="confirm-message">{{ data.message }}</p>
      <div class="confirm-actions">
        <button mat-stroked-button (click)="dialogRef.close(false)" class="btn-cancel">
          {{ data.cancelText || 'Annuler' }}
        </button>
        <button mat-flat-button [color]="data.color === 'success' ? 'primary' : (data.color || 'warn')"
                (click)="dialogRef.close(true)" class="btn-confirm">
          <mat-icon>{{ getConfirmIcon() }}</mat-icon>
          {{ data.confirmText || 'Confirmer' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .confirm-dialog {
      text-align: center;
      padding: 24px 16px 8px;
      min-width: 340px;
      max-width: 420px;
    }

    .confirm-icon-wrapper {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;

      mat-icon {
        font-size: 32px;
        width: 32px;
        height: 32px;
      }

      &.icon-warn {
        background: #fef2f2;
        mat-icon { color: #dc2626; }
      }
      &.icon-primary {
        background: #eff6ff;
        mat-icon { color: #2563eb; }
      }
      &.icon-success {
        background: #f0fdf4;
        mat-icon { color: #16a34a; }
      }
      &.icon-accent {
        background: #fefce8;
        mat-icon { color: #ca8a04; }
      }
    }

    .confirm-title {
      font-size: 18px;
      font-weight: 700;
      color: #1a1a2e;
      margin: 0 0 8px;
    }

    .confirm-message {
      font-size: 14px;
      color: #6b7280;
      margin: 0 0 28px;
      line-height: 1.5;
    }

    .confirm-actions {
      display: flex;
      gap: 12px;
      justify-content: center;
      padding-bottom: 8px;

      button {
        min-width: 120px;
        border-radius: 8px;
        font-weight: 600;
        padding: 8px 20px;
      }

      .btn-cancel {
        color: #6b7280;
        border-color: #d1d5db;

        &:hover {
          background: #f3f4f6;
        }
      }

      .btn-confirm {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;

        mat-icon {
          font-size: 18px;
          width: 18px;
          height: 18px;
        }
      }
    }
  `]
})
export class ConfirmDialogComponent {
  dialogRef = inject(MatDialogRef<ConfirmDialogComponent>);
  data: ConfirmDialogData = inject(MAT_DIALOG_DATA);

  getConfirmIcon(): string {
    switch (this.data.color) {
      case 'success': return 'check_circle';
      case 'primary': return 'check';
      default: return 'warning';
    }
  }
}
