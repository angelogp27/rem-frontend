import { Component, inject, input, signal, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { ProjectService } from '../../../core/services/project.service';
import { Network } from 'vis-network';

interface TraceabilityMatrix {
  requisitoId: string;
  codigoRequisito: string;
  descripcionRequisito: string;
  usuarioId?: string;
  username?: string;
  stakeholders?: string;
  nivelCeremonia?: string;
  casoUso?: string;
  dependencias?: string[];
  rawStakeholders?: any[];
  estadoEspecificacion: 'Completa' | 'Incompleta' | 'N/A';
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
    MatButtonToggleModule,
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
  readonly displayedColumns = ['codigoRequisito', 'descripcionRequisito', 'estadoEspecificacion', 'stakeholders', 'asignadoA', 'casoUso'];

  viewMode: 'table' | 'graph' = 'table';
  @ViewChild('networkContainer') networkContainer!: ElementRef;
  private networkInstance: any;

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
            casoUso: req.detallesCasoUso ? (req.detallesCasoUso.nombre || 'Caso de Uso') : 'Sin CU',
            dependencias: req.dependencias || [],
            rawStakeholders: req.stakeholders || [],
            estadoEspecificacion: this.calculateCompleteness(req)
          }));
          this.dataSource.set(mappedData);
          if (this.viewMode === 'graph') {
            setTimeout(() => this.drawNetwork(), 100);
          }
        }
        this.isLoading.set(false);
      },
      error: () => {
        this.snackBar.open('Error al cargar la matriz de trazabilidad', 'Cerrar', { duration: 4000 });
        this.isLoading.set(false);
      }
    });
  }

  private calculateCompleteness(req: any): 'Completa' | 'Incompleta' | 'N/A' {
    if (req.tipo !== 'RF') {
      return 'N/A'; // Or Completa since they don't have ceremonies
    }
    const detalles = req.detallesCasoUso;
    if (!detalles) return 'Incompleta';

    if (req.nivelCeremonia === 'BAJA') {
      return (detalles.actorPrincipal && detalles.flujoBasico && detalles.postcondiciones) ? 'Completa' : 'Incompleta';
    } else if (req.nivelCeremonia === 'ALTA') {
      return (detalles.actorPrincipal && detalles.flujoBasico && detalles.garantiasExito && detalles.disparador) ? 'Completa' : 'Incompleta';
    }
    return 'Incompleta';
  }

  toggleViewMode(mode: 'table' | 'graph'): void {
    this.viewMode = mode;
    if (mode === 'graph') {
      setTimeout(() => this.drawNetwork(), 100);
    }
  }

  private drawNetwork(): void {
    if (!this.networkContainer) return;

    const nodes: any[] = [];
    const edges: any[] = [];
    const stakeholderSet = new Set<string>();

    this.dataSource().forEach(req => {
      // Create Requirement node
      nodes.push({
        id: req.codigoRequisito,
        label: req.codigoRequisito,
        title: req.descripcionRequisito,
        shape: 'box',
        color: { background: '#1976d2', border: '#115293' },
        font: { color: 'white' }
      });

      // Requirement -> Requirement edges
      if (req.dependencias) {
        req.dependencias.forEach(dep => {
          edges.push({
            from: req.codigoRequisito,
            to: dep,
            arrows: 'to',
            color: '#666'
          });
        });
      }

      // Requirement -> Stakeholder edges
      if (req.rawStakeholders) {
        req.rawStakeholders.forEach(st => {
          const stId = 'ST-' + st.id;
          if (!stakeholderSet.has(stId)) {
            stakeholderSet.add(stId);
            nodes.push({
              id: stId,
              label: st.nombre,
              title: st.rol || 'Stakeholder',
              shape: 'ellipse',
              color: { background: '#388e3c', border: '#2e7d32' },
              font: { color: 'white' }
            });
          }
          edges.push({
            from: req.codigoRequisito,
            to: stId,
            arrows: 'to',
            dashes: true,
            color: '#388e3c'
          });
        });
      }
    });

    const data = { nodes, edges };
    const options = {
      nodes: {
        borderWidth: 2,
        shadow: true
      },
      edges: {
        smooth: {
          enabled: true,
          type: 'continuous',
          roundness: 0.5
        }
      },
      physics: {
        barnesHut: {
          gravitationalConstant: -2000,
          centralGravity: 0.1,
          springLength: 150,
          springConstant: 0.04
        }
      }
    };

    if (this.networkInstance) {
      this.networkInstance.destroy();
    }
    this.networkInstance = new Network(this.networkContainer.nativeElement, data, options);
  }
}
