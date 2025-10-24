import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

@Component({
  standalone: true,
  template: `
    <h2 mat-dialog-title>{{ data?.title || 'Confirmar' }}</h2>
    <div mat-dialog-content>
      <p>{{ safeMessage }}</p>
    </div>
    <div mat-dialog-actions align="end">
      <button mat-stroked-button (click)="close(false)">Cancelar</button>
      <button mat-flat-button color="warn" (click)="close(true)">Eliminar</button>
    </div>
  `,
  imports: [CommonModule, MatDialogModule, MatButtonModule]
})
export class ConfirmDialogComponent {
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { title?: string; message?: string } | null,
    private ref: MatDialogRef<ConfirmDialogComponent>
  ) { }

  get safeMessage(): string {
    const raw = this.data?.message ?? '¿Estás seguro?';
    return raw.replace(/["'“”«»]/g, '');
  }

  close(v: boolean): void {
    this.ref.close(v);
  }
}
