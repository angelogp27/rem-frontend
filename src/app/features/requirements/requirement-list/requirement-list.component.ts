import { Component, inject, input, signal, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { debounceTime, distinctUntilChanged } from 'rxjs';

import { RequirementService } from '../../../core/services/requirement.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { RequirementDetailsDialogComponent } from '../requirement-details-dialog/requirement-details-dialog.component';
import { RequirementFormDialogComponent } from '../requirement-form-dialog/requirement-form-dialog.component';
import { UseCaseEditorComponent } from '../../specification/use-case-editor/use-case-editor.component';
import type { Requirement, Project } from '../../../core/models';

@Component({
  selector: 'app-requirement-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatDividerModule,
  ],
  templateUrl: './requirement-list.component.html',
  styleUrl: './requirement-list.component.css',
})
export class RequirementListComponent implements OnInit {
  private readonly requirementService = inject(RequirementService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  // Input requerido del proyecto padre
  projectId = input.required<string>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  readonly displayedColumns = ['codigo', 'descripcion', 'tipo', 'estado', 'prioridad', 'asignado', 'acciones'];
  readonly dataSource = new MatTableDataSource<Requirement>([]);
  readonly isLoading = signal(true);
  
  // Filtros
  readonly searchControl = new FormControl('');
  readonly tipoFilter = new FormControl('');
  readonly estadoFilter = new FormControl('');
  readonly prioridadFilter = new FormControl('');

  totalElements = 0;
  pageSize = 10;
  pageIndex = 0;

  ngOnInit(): void {
    this.loadRequirements();

    // Filtros locales
    this.searchControl.valueChanges.pipe(debounceTime(300), distinctUntilChanged()).subscribe(() => this.filterData());
    this.tipoFilter.valueChanges.subscribe(() => this.filterData());
    this.estadoFilter.valueChanges.subscribe(() => this.filterData());
    this.prioridadFilter.valueChanges.subscribe(() => this.filterData());
  }

  loadRequirements(): void {
    this.isLoading.set(true);
    this.requirementService.getRequirements(this.projectId(), this.pageIndex, this.pageSize).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.dataSource.data = response.data.content;
          this.totalElements = response.data.totalElements;
        }
        this.isLoading.set(false);
      },
      error: () => {
        this.snackBar.open('Error al cargar los requisitos', 'Cerrar', { duration: 4000, panelClass: 'snackbar-error' });
        this.isLoading.set(false);
      },
    });
  }

  filterData(): void {
    const search = this.searchControl.value?.toLowerCase() || '';
    const tipo = this.tipoFilter.value || '';
    const estado = this.estadoFilter.value || '';
    const prioridad = this.prioridadFilter.value || '';

    this.dataSource.filterPredicate = (data: Requirement) => {
      const matchSearch = data.descripcion.toLowerCase().includes(search) || data.codigo.toLowerCase().includes(search);
      const matchTipo = !tipo || data.tipo === tipo;
      const matchEstado = !estado || data.estado === estado;
      const matchPrioridad = !prioridad || data.prioridad === prioridad;
      return matchSearch && matchTipo && matchEstado && matchPrioridad;
    };
    this.dataSource.filter = `${search}${tipo}${estado}${prioridad}`;
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadRequirements();
  }

  openCreateDialog(defaultType?: string): void {
    const dialogRef = this.dialog.open(RequirementFormDialogComponent, {
      width: '700px',
      disableClose: true,
      data: { projectId: this.projectId(), defaultType }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadRequirements();
        this.snackBar.open('Requisito creado exitosamente', 'OK', { duration: 3000, panelClass: 'snackbar-success' });
      }
    });
  }

  openEditDialog(requirement: Requirement): void {
    const dialogRef = this.dialog.open(RequirementFormDialogComponent, {
      width: '700px',
      disableClose: true,
      data: { projectId: this.projectId(), requirement }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadRequirements();
        this.snackBar.open('Requisito actualizado exitosamente', 'OK', { duration: 3000, panelClass: 'snackbar-success' });
      }
    });
  }

  openDetailsDialog(requirement: Requirement): void {
    this.dialog.open(RequirementDetailsDialogComponent, {
      width: '700px',
      data: {
        requirement,
        projectId: this.projectId()
      }
    });
  }

  openUseCaseEditor(requirement: Requirement): void {
    const dialogRef = this.dialog.open(UseCaseEditorComponent, {
      width: '800px',
      maxHeight: '90vh',
      disableClose: true,
      data: { projectId: this.projectId(), requirement }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadRequirements();
      }
    });
  }

  deleteRequirement(requirement: Requirement): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        title: 'Eliminar Requisito',
        message: `¿Está seguro de eliminar el requisito "${requirement.codigo}"? Esta acción no se puede deshacer.`,
        confirmText: 'Eliminar',
        color: 'warn',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.requirementService.deleteRequirement(this.projectId(), requirement.id).subscribe({
          next: () => {
            this.loadRequirements();
            this.snackBar.open('Requisito eliminado', 'OK', { duration: 3000, panelClass: 'snackbar-success' });
          },
          error: () => {
            this.snackBar.open('Error al eliminar el requisito', 'Cerrar', { duration: 4000, panelClass: 'snackbar-error' });
          },
        });
      }
    });
  }

  changeStatus(req: Requirement, newStatus: string): void {
    this.requirementService.changeStatus(this.projectId(), req.id, newStatus).subscribe({
      next: () => {
        this.loadRequirements();
        this.snackBar.open('Estado actualizado', 'OK', { duration: 2000, panelClass: 'snackbar-success' });
      },
      error: () => {
        this.snackBar.open('Error al actualizar estado', 'Cerrar', { duration: 3000, panelClass: 'snackbar-error' });
      }
    });
  }

  // --- Utility CSS Classes ---
  getPrioridadClass(prioridad: string): string {
    const map: Record<string, string> = {
      'CRITICA': 'prio-critica',
      'ALTA': 'prio-alta',
      'MEDIA': 'prio-media',
      'BAJA': 'prio-baja',
    };
    return map[prioridad] || '';
  }

  getEstadoClass(estado: string): string {
    const map: Record<string, string> = {
      'REGISTRADO': 'estado-registrado',
      'EN_ANALISIS': 'estado-analisis',
      'VALIDADO': 'estado-validado',
      'APROBADO': 'estado-aprobado',
    };
    return map[estado] || '';
  }

  formatTipo(tipo: string): string {
    switch (tipo) {
      case 'RF': return 'Funcional';
      case 'RNF': return 'No Funcional (Genérico)';
      case 'RNF_RENDIMIENTO': return 'Rendimiento';
      case 'RNF_DISENO': return 'Diseño';
      case 'RNF_CALIDAD': return 'Calidad';
      case 'BR': return 'Regla de Negocio';
      case 'IE': return 'Interfaz Externa';
      default: return tipo;
    }
  }
}
