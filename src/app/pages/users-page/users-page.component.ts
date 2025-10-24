import { Component, OnInit, ViewChild, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UsersService, User } from '../../services/users.services';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ReactiveFormsModule } from '@angular/forms';
import { UserFormDialogComponent } from '../users-dialog/user-form-dialog.component';
import { ConfirmDialogComponent } from '../users/confirm-dialog.component';

@Component({
  standalone: true,
  selector: 'app-users-page',
  templateUrl: './users-page.component.html',
  styleUrls: ['./users-page.component.scss'],
  imports: [
    CommonModule,
    MatTableModule, MatIconModule, MatButtonModule,
    MatInputModule, MatFormFieldModule, MatCardModule,
    MatDialogModule, MatSnackBarModule, ReactiveFormsModule, MatToolbarModule
  ]
})
export class UsersPageComponent implements OnInit {
  private usersSvc = inject(UsersService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  displayedColumns = ['name', 'email', 'phone', 'city', 'actions'];
  data = signal<User[]>([]);
  filter = signal<string>('');

  filtered = computed(() => {
    const f = this.filter().toLowerCase().trim();
    if (!f) return this.data();
    return this.data().filter(u =>
      [u.name, u.email, u.phone, u.city, u.company, u.website]
        .filter(Boolean)
        .some(v => (v + '').toLowerCase().includes(f))
    );
  });

  async ngOnInit() {
    await this.usersSvc.loadInitial();
    this.usersSvc.working$.subscribe(arr => this.data.set(arr));
  }

  openCreate() {
    const ref = this.dialog.open(UserFormDialogComponent, {
      width: '950px',
      maxWidth: '96vw',
      maxHeight: '90vh',
      panelClass: 'dialog-xl',
      autoFocus: false, data: null
    });
    ref.afterClosed().subscribe((val: Omit<User, 'id'> | undefined) => {
      if (!val) return;
      this.usersSvc.add(val);
      this.snack.open('Usuario creado (temporal).', 'OK', { duration: 2000 });
    });
  }

  openEdit(user: User) {
    const ref = this.dialog.open(UserFormDialogComponent, {
      width: '950px',
      maxWidth: '96vw',
      maxHeight: '90vh',
      panelClass: 'dialog-xl',
      autoFocus: false, data: user
    });
    ref.afterClosed().subscribe((val: Partial<User> | undefined) => {
      if (!val) return;
      this.usersSvc.update(user.id, val);
      this.snack.open('Usuario editado (temporal).', 'OK', { duration: 2000 });
    });
  }

  delete(user: User) {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '480px',
      data: { title: 'Eliminar', message: `¿Eliminar a "${user.name}"?` }
    });
    ref.afterClosed().subscribe((ok: boolean) => {
      if (ok) {
        this.usersSvc.delete(user.id);
        this.snack.open('Usuario eliminado (temporal).', 'OK', { duration: 2000 });
      }
    });
  }

  async reset() {
    await this.usersSvc.resetToPristine();
    this.snack.open('Data restablecida a estado inicial.', 'OK', { duration: 2000 });
  }
}
