import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ProjectService } from '../../../core/services/project.service';
import { ErsService } from '../../../core/services/ers.service';
import type { Project } from '../../../core/models';
import { asBlob } from 'html-docx-js-typescript';
import { saveAs } from 'file-saver';

import { RequirementListComponent } from '../../requirements/requirement-list/requirement-list.component';
import { TraceabilityMatrixComponent } from '../../requirements/traceability-matrix/traceability-matrix.component';
import { StakeholderListComponent } from '../../capture/stakeholder-list/stakeholder-list.component';
import { ErsEditorComponent } from '../../specification/ers-editor/ers-editor.component';
import { RequirementValidationComponent } from '../../validation/requirement-validation/requirement-validation.component';
import { ChangeRequestListComponent } from '../../change-management/change-request-list/change-request-list.component';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatTabsModule,
    RequirementListComponent,
    TraceabilityMatrixComponent,
    StakeholderListComponent,
    ErsEditorComponent,
    RequirementValidationComponent,
    ChangeRequestListComponent,
  ],
  templateUrl: './project-detail.component.html',
  styleUrl: './project-detail.component.css',
})
export class ProjectDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly location = inject(Location);
  private readonly projectService = inject(ProjectService);
  private readonly ersService = inject(ErsService);
  private readonly snackBar = inject(MatSnackBar);

  readonly project = signal<Project | null>(null);
  readonly isLoading = signal(true);

  ngOnInit(): void {
    const projectId = this.route.snapshot.paramMap.get('projectId');
    if (projectId) {
      this.loadProject(projectId);
    } else {
      this.goBack();
    }
  }

  private loadProject(id: string): void {
    this.isLoading.set(true);
    this.projectService.getProject(id).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.project.set(response.data);
        }
        this.isLoading.set(false);
      },
      error: () => {
        this.snackBar.open('Error al cargar el proyecto', 'Cerrar', {
          duration: 4000,
          panelClass: 'snackbar-error',
        });
        this.isLoading.set(false);
        this.goBack();
      },
    });
  }

  goBack(): void {
    this.location.back();
  }

  getEstadoClass(estado?: string): string {
    if (!estado) return '';
    const map: Record<string, string> = {
      ACTIVO: 'chip-activo',
      PAUSADO: 'chip-pausado',
      CERRADO: 'chip-cerrado',
    };
    return map[estado] || '';
  }

  exportarERS(): void {
    const p = this.project();
    if (!p) return;
    
    this.snackBar.open('Obteniendo documento ERS...', '', { duration: 2000 });
    this.ersService.getErs(p.id).subscribe({
      next: async (res) => {
        if (res.success && res.data && res.data.ersMarkdown) {
          try {
            const htmlContent = `
              <!DOCTYPE html>
              <html>
              <head>
                <meta charset="UTF-8">
                <title>Especificación de Requisitos de Software</title>
                <style>
                  body { font-family: 'Arial', sans-serif; }
                  h1, h2, h3 { color: #2c3e50; }
                </style>
              </head>
              <body>
                ${res.data.ersMarkdown}
              </body>
              </html>
            `;
            const docxBlob = await asBlob(htmlContent);
            saveAs(docxBlob as Blob, `ERS_${p.codigo || p.id}.docx`);
            this.snackBar.open('Documento exportado exitosamente', 'OK', { duration: 3000, panelClass: 'snackbar-success' });
          } catch (error) {
            console.error('Error DOCX:', error);
            this.snackBar.open('Error al generar DOCX', 'Cerrar', { duration: 3000, panelClass: 'snackbar-error' });
          }
        } else {
          this.snackBar.open('El documento ERS está vacío', 'Cerrar', { duration: 3000, panelClass: 'snackbar-error' });
        }
      },
      error: () => {
        this.snackBar.open('Error al obtener documento ERS', 'Cerrar', { duration: 3000, panelClass: 'snackbar-error' });
      }
    });
  }
}
