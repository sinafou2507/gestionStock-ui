import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import { ClientService } from '../../../core/services/client.service';
import { ToastService } from '../../../core/services/toast.service';
import { Client } from '../../../core/models';

export interface ClientFormDialogData {
  client?: Client;
}

@Component({
  selector: 'app-client-form-dialog',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatDialogModule,
    MatFormFieldModule, MatInputModule, MatButtonModule, MatTooltipModule,
    MatIconModule
  ],
  templateUrl: './client-form-dialog.component.html',
  styleUrl: './client-form-dialog.component.scss'
})
export class ClientFormDialogComponent implements OnInit {
  private clientService = inject(ClientService);
  private toastService = inject(ToastService);
  dialogRef = inject(MatDialogRef<ClientFormDialogComponent>);
  data: ClientFormDialogData = inject(MAT_DIALOG_DATA);

  isEdit = false;
  saving = false;

  form = {
    nom: '',
    email: '',
    telephone: '',
    adresse: '',
    ville: '',
    pays: '',
    notes: '',
  };

  ngOnInit(): void {
    if (this.data.client) {
      this.isEdit = true;
      const c = this.data.client;
      this.form = {
        nom: c.nom,
        email: c.email || '',
        telephone: c.telephone || '',
        adresse: c.adresse || '',
        ville: c.ville || '',
        pays: c.pays || '',
        notes: c.notes || '',
      };
    }
  }

  get isFormValid(): boolean {
    return !!this.form.nom.trim();
  }

  onSave(): void {
    if (!this.isFormValid) return;
    this.saving = true;

    const payload = { ...this.form };

    if (this.isEdit) {
      this.clientService.updateClient(this.data.client!.id, payload).subscribe({
        next: () => {
          this.toastService.success('Client mis à jour');
          this.dialogRef.close(true);
        },
        error: () => {
          this.toastService.error('Erreur lors de la mise à jour');
          this.saving = false;
        },
      });
    } else {
      this.clientService.createClient(payload).subscribe({
        next: () => {
          this.toastService.success('Client créé');
          this.dialogRef.close(true);
        },
        error: () => {
          this.toastService.error('Erreur lors de la création');
          this.saving = false;
        },
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}
