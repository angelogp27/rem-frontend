import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';
import {
  ApiResponse,
  Page,
  Requirement,
  RequirementRequest,
} from '../models';

@Injectable({ providedIn: 'root' })
export class RequirementService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  private readonly apiUrl = environment.apiUrl;

  private get headers() {
    const user = this.authService.getUser();
    return { 'X-Usuario-Id': user ? user.id : '' };
  }

  /** Listar requisitos de un proyecto */
  getRequirements(projectId: string, page = 0, size = 20): Observable<ApiResponse<Page<Requirement>>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<ApiResponse<Page<Requirement>>>(
      `${this.apiUrl}/projects/${projectId}/requirements`,
      { params }
    );
  }

  /** Obtener un requisito por ID */
  getRequirement(projectId: string, reqId: string): Observable<ApiResponse<Requirement>> {
    return this.http.get<ApiResponse<Requirement>>(
      `${this.apiUrl}/projects/${projectId}/requirements/${reqId}`
    );
  }

  /** Crear requisito */
  createRequirement(projectId: string, req: RequirementRequest): Observable<ApiResponse<Requirement>> {
    return this.http.post<ApiResponse<Requirement>>(
      `${this.apiUrl}/projects/${projectId}/requirements`,
      req,
      { headers: this.headers }
    );
  }

  /** Actualizar requisito */
  updateRequirement(
    projectId: string,
    reqId: string,
    req: Partial<RequirementRequest>
  ): Observable<ApiResponse<Requirement>> {
    return this.http.put<ApiResponse<Requirement>>(
      `${this.apiUrl}/projects/${projectId}/requirements/${reqId}`,
      req,
      { headers: this.headers }
    );
  }

  /** Cambiar estado de un requisito */
  changeStatus(
    projectId: string,
    reqId: string,
    nuevoEstado: string
  ): Observable<ApiResponse<Requirement>> {
    return this.http.patch<ApiResponse<Requirement>>(
      `${this.apiUrl}/projects/${projectId}/requirements/${reqId}/status`,
      { estado: nuevoEstado },
      { headers: this.headers }
    );
  }

  /** Eliminar requisito */
  deleteRequirement(projectId: string, reqId: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(
      `${this.apiUrl}/projects/${projectId}/requirements/${reqId}`,
      { headers: this.headers }
    );
  }
}
