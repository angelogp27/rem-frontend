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
  usuarioId?: string;
  username?: string;
  stakeholders?: string;
  nivelCeremonia?: string;
  casoUso?: string;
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
  readonly displayedColumns = ['codigoRequisito', 'descripcionRequisito', 'stakeholders', 'asignadoA', 'casoUso'];

  ngOnInit(): void {
    this.loadMatrix();
  }

  loadMatrix(): void {
    this.isLoading.set(true);
    // Asumimos que getTraceabilityMatrix fue implementado en ProjectService de acuerdo al backend doc
    this.projectService.getTraceabilityMatrix(this.projectId()).subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          const mappedData: TraceabilityMatrix[] = response.data.map((req: any) => ({
            requisitoId: req.id,
            codigoRequisito: req.codigo,
            descripcionRequisito: req.descripcion,
            usuarioId: req.asignadoA?.id,
            username: req.asignadoA?.username || 'Sin Asignar',
            stakeholders: req.stakeholders?.length > 0 
                ? req.stakeholders.map((s: any) => s.nombre).join(', ') 
                : 'Ninguno',
            nivelCeremonia: req.nivelCeremonia,
            casoUso: req.detallesCasoUso ? (req.detallesCasoUso.nombre || 'Caso de Uso') : 'Sin CU'
          }));
          this.dataSource.set(mappedData);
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
