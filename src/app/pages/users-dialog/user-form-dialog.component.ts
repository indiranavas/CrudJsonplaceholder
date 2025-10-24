import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { User } from '../../services/users.services';

@Component({
  standalone: true,
  template: `
    <h2 mat-dialog-title>{{ data ? 'Editar usuario' : 'Crear usuario' }}</h2>

    <!-- usa esta caja como content para controlar padding y grid -->
    <div mat-dialog-content class="content" [formGroup]="form">
      <div class="form-grid">
        <mat-form-field appearance="outline">
          <mat-label>Nombre</mat-label>
          <input matInput formControlName="name">
          <mat-error *ngIf="form.controls.name.invalid && form.controls.name.touched">
            Nombre requerido
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Correo electrónico</mat-label>
          <input matInput formControlName="email" type="email">
          <mat-error *ngIf="form.controls.email.invalid && form.controls.email.touched">
            Email válido requerido
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Teléfono</mat-label>
          <input matInput formControlName="phone">
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Ciudad</mat-label>
          <input matInput formControlName="city">
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Sitio web</mat-label>
          <input matInput formControlName="website">
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Empresa</mat-label>
          <input matInput formControlName="company">
        </mat-form-field>
      </div>
    </div>

    <div mat-dialog-actions align="end" class="actions">
      <button mat-stroked-button (click)="close()">Cancelar</button>
      <button mat-flat-button color="primary" (click)="save()" [disabled]="form.invalid">
        {{ data ? 'Guardar' : 'Crear' }}
      </button>
    </div>
  `,
  styles: [`
    /* caja del contenido con buen padding y scroll si es necesario */
    .content {
      padding: 20px 24px;
      max-height: 70vh;
      overflow: auto;
    }

    /* grid cómodo: 2 columnas en desktop, 1 en mobile */
    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px 24px;
    }

    mat-form-field { width: 100%; }

    /* más aire en las acciones */
    .actions {
      padding: 16px 24px;
      border-top: 1px solid rgba(0,0,0,.06);
      gap: 10px;
    }

    /* responsive */
    @media (max-width: 840px) {
      .form-grid { grid-template-columns: 1fr; }
    }
  `],
  imports: [
    CommonModule, MatDialogModule, ReactiveFormsModule,
    MatFormFieldModule, MatInputModule, MatButtonModule
  ]
})
export class UserFormDialogComponent {
  form = this.fb.group({
    name: [this.data?.name ?? '', [Validators.required]],
    email: [this.data?.email ?? '', [Validators.required, Validators.email]],
    phone: [this.data?.phone ?? ''],
    city: [this.data?.city ?? ''],
    website: [this.data?.website ?? ''],
    company: [this.data?.company ?? ''],
  });

  constructor(
    private fb: FormBuilder,
    private ref: MatDialogRef<UserFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: User | null
  ) { }

  close() { this.ref.close(); }
  save() { if (!this.form.invalid) this.ref.close(this.form.value); }
}
