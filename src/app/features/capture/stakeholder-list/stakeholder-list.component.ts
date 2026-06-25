import { Component, inject, signal, input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { StakeholderService, Stakeholder, StakeholderRequest } from '../../../core/services/stakeholder.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-stakeholder-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatDialogModule,
  ],
  templateUrl: './stakeholder-list.component.html',
  styleUrl: './stakeholder-list.component.css',
})
export class StakeholderListComponent implements OnInit {
  readonly projectId = input.required<string>();

  private readonly service = inject(StakeholderService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly isLoading = signal(true);
  readonly stakeholders = signal<Stakeholder[]>([]);

  // Inline form
  showForm = false;
  editingId: string | null = null;
  formData: StakeholderRequest = { nombre: '', rol: '', organizacion: '', nivelInfluencia: 'MEDIO', contacto: '' };

  displayedColumns = ['nombre', 'rol', 'organizacion', 'nivelInfluencia', 'contacto', 'acciones'];

  ngOnInit(): void {
    this.loadStakeholders();
  }

  private loadStakeholders(): void {
    this.isLoading.set(true);
    this.service.getStakeholders(this.projectId()).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.stakeholders.set(res.data);
        }
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  openForm(stakeholder?: Stakeholder): void {
    this.showForm = true;
    if (stakeholder) {
      this.editingId = stakeholder.id;
      this.formData = {
        nombre: stakeholder.nombre,
        rol: stakeholder.rol,
        organizacion: stakeholder.organizacion || '',
        nivelInfluencia: stakeholder.nivelInfluencia,
        contacto: stakeholder.contacto || '',
      };
    } else {
      this.editingId = null;
      this.formData = { nombre: '', rol: '', organizacion: '', nivelInfluencia: 'MEDIO', contacto: '' };
    }
  }

  cancelForm(): void {
    this.showForm = false;
    this.editingId = null;
  }

  saveStakeholder(): void {
    const request$ = this.editingId
      ? this.service.updateStakeholder(this.projectId(), this.editingId, this.formData)
      : this.service.createStakeholder(this.projectId(), this.formData);

    request$.subscribe({
      next: () => {
        this.snackBar.open(this.editingId ? 'Stakeholder actualizado' : 'Stakeholder creado', 'Cerrar', { duration: 3000 });
        this.showForm = false;
        this.editingId = null;
        this.loadStakeholders();
      },
      error: () => {
        this.snackBar.open('Error al guardar stakeholder', 'Cerrar', { duration: 3000 });
      },
    });
  }

  deleteStakeholder(s: Stakeholder): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Eliminar Stakeholder', message: `¿Desea eliminar a "${s.nombre}"?` },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.service.deleteStakeholder(this.projectId(), s.id).subscribe({
          next: () => {
            this.snackBar.open('Stakeholder eliminado', 'Cerrar', { duration: 3000 });
            this.loadStakeholders();
          },
        });
      }
    });
  }

  getInfluenciaLabel(nivel: string): string {
    const map: Record<string, string> = { BAJO: 'Bajo', MEDIO: 'Medio', ALTO: 'Alto' };
    return map[nivel] || nivel;
  }
}
