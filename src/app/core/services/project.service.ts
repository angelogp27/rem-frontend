import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, shareReplay, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse, Page, Project, ProjectRequest, DashboardStatsResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/projects`;

  /** Listar proyectos con paginación */
  getProjects(page = 0, size = 20): Observable<ApiResponse<Page<Project>>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<ApiResponse<Page<Project>>>(this.apiUrl, { params }).pipe(
      shareReplay(1)
    );
  }

  /** Obtener estadisticas del dashboard */
  getDashboardStats(): Observable<ApiResponse<DashboardStatsResponse>> {
    return this.http.get<ApiResponse<DashboardStatsResponse>>(`${environment.apiUrl}/dashboard/stats`);
  }

  /** Obtener un proyecto por ID */
  getProject(id: string): Observable<ApiResponse<Project>> {
    return this.http.get<ApiResponse<Project>>(`${this.apiUrl}/${id}`);
  }

  /** Crear proyecto */
  createProject(project: ProjectRequest): Observable<ApiResponse<Project>> {
    return this.http.post<ApiResponse<Project>>(this.apiUrl, project);
  }

  /** Actualizar proyecto */
  updateProject(id: string, project: Partial<ProjectRequest>): Observable<ApiResponse<Project>> {
    return this.http.put<ApiResponse<Project>>(`${this.apiUrl}/${id}`, project);
  }

  /** Eliminar proyecto (soft delete) */
  deleteProject(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }

  /** Exportar ERS como documento DOCX */
  exportERS(projectId: string): Observable<Blob> {
    return this.http.post(
      `${this.apiUrl}/${projectId}/export/ers`,
      {},
      { responseType: 'blob' }
    ).pipe(
      tap((blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `REM_${projectId}.docx`;
        a.click();
        window.URL.revokeObjectURL(url);
      })
    );
  }

  /** Obtener matriz de trazabilidad de un proyecto */
  getTraceabilityMatrix(projectId: string): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(
      `${this.apiUrl}/${projectId}/traceability`
    );
  }
}
