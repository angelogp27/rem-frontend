import { Component, inject, input, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ProjectService } from '../../../core/services/project.service';

interface TraceabilityMatrix {
  requisitoId: string;
  codigoRequisito: string;
  descripcionRequisito: string;
  usuarioId: string;
  username: string;
  fechaAsignacion: string;
}

@Component({
  selector: 'app-traceability-matrix',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './traceability-matrix.component.html',
  styleUrl: './traceability-matrix.component.css',
})
export class TraceabilityMatrixComponent implements OnInit {
  private readonly projectService = inject(ProjectService);
  private readonly snackBar = inject(MatSnackBar);

  projectId = input.required<string>();

  readonly isLoading = signal(true);
  readonly dataSource = signal<TraceabilityMatrix[]>([]);
  readonly displayedColumns = ['codigoRequisito', 'descripcionRequisito', 'asignadoA', 'fechaAsignacion'];

  ngOnInit(): void {
    this.loadMatrix();
  }

  loadMatrix(): void {
    this.isLoading.set(true);
    // Asumimos que getTraceabilityMatrix fue implementado en ProjectService de acuerdo al backend doc
    this.projectService.getTraceabilityMatrix(this.projectId()).subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          this.dataSource.set(response.data);
        }
        this.isLoading.set(false);
      },
      error: () => {
        this.snackBar.open('Error al cargar la matriz de trazabilidad', 'Cerrar', { duration: 4000 });
        this.isLoading.set(false);
      }
    });
  }
}
