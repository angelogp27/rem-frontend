import { Component, inject, signal, OnInit, ViewChild } from '@angular/core';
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
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { debounceTime, distinctUntilChanged } from 'rxjs';

import { ProjectService } from '../../../core/services/project.service';
import { ProjectFormDialogComponent } from '../project-form-dialog/project-form-dialog.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import type { Project } from '../../../core/models';

@Component({
  selector: 'app-project-list',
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
    MatChipsModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatTooltipModule,
  ],
  templateUrl: './project-list.component.html',
  styleUrl: './project-list.component.css',
})
export class ProjectListComponent implements OnInit {
  private readonly projectService = inject(ProjectService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  readonly displayedColumns = ['codigo', 'nombre', 'jefeProyecto', 'analista', 'estado', 'fechaCreacion', 'acciones'];
  readonly dataSource = new MatTableDataSource<Project>([]);
  readonly isLoading = signal(true);
  readonly searchControl = new FormControl('');
  readonly estadoFilter = new FormControl('');

  // Paginación server-side
  totalElements = 0;
  pageSize = 10;
  pageIndex = 0;

  ngOnInit(): void {
    this.loadProjects();

    // Búsqueda con debounce
    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe(() => {
        this.pageIndex = 0;
        this.filterData();
      });

    this.estadoFilter.valueChanges.subscribe(() => {
      this.pageIndex = 0;
      this.filterData();
    });
  }

  loadProjects(): void {
    this.isLoading.set(true);
    this.projectService.getProjects(this.pageIndex, this.pageSize).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.dataSource.data = response.data.content;
          this.totalElements = response.data.totalElements;
        }
        this.isLoading.set(false);
      },
      error: () => {
        this.snackBar.open('Error al cargar los proyectos', 'Cerrar', { duration: 4000, panelClass: 'snackbar-error' });
        this.isLoading.set(false);
      },
    });
  }

  filterData(): void {
    const search = this.searchControl.value?.toLowerCase() || '';
    const estado = this.estadoFilter.value || '';

    this.dataSource.filterPredicate = (data: Project) => {
      const matchesSearch =
        !search ||
        data.nombre.toLowerCase().includes(search) ||
        data.codigo.toLowerCase().includes(search);
      const matchesEstado = !estado || data.estado === estado;
      return matchesSearch && matchesEstado;
    };
    this.dataSource.filter = `${search}${estado}`;
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadProjects();
  }

  openCreateDialog(): void {
    const dialogRef = this.dialog.open(ProjectFormDialogComponent, {
      width: '600px',
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadProjects();
        this.snackBar.open('Proyecto creado exitosamente', 'OK', { duration: 3000, panelClass: 'snackbar-success' });
      }
    });
  }

  openEditDialog(project: Project): void {
    const dialogRef = this.dialog.open(ProjectFormDialogComponent, {
      width: '600px',
      disableClose: true,
      data: { project },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadProjects();
        this.snackBar.open('Proyecto actualizado exitosamente', 'OK', { duration: 3000, panelClass: 'snackbar-success' });
      }
    });
  }

  deleteProject(project: Project): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        title: 'Eliminar Proyecto',
        message: `¿Está seguro de eliminar el proyecto "${project.nombre}" (${project.codigo})?`,
        confirmText: 'Eliminar',
        color: 'warn',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.projectService.deleteProject(project.id).subscribe({
          next: () => {
            this.loadProjects();
            this.snackBar.open('Proyecto eliminado', 'OK', { duration: 3000, panelClass: 'snackbar-success' });
          },
          error: () => {
            this.snackBar.open('Error al eliminar el proyecto', 'Cerrar', { duration: 4000, panelClass: 'snackbar-error' });
          },
        });
      }
    });
  }

  getEstadoClass(estado: string): string {
    const map: Record<string, string> = {
      ACTIVO: 'chip-activo',
      PAUSADO: 'chip-pausado',
      CERRADO: 'chip-cerrado',
    };
    return map[estado] || '';
  }
}
