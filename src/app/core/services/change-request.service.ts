import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, Requirement, User } from '../models';

export type ChangeRequestStatus = 'PROPUESTO' | 'ANALIZADO' | 'APROBADO' | 'RECHAZADO';

export interface ChangeRequest {
  id: string;
  requisitoId: string;
  codigoRequisito: string;
  solicitante: User;
  justificacion: string;
  textoPropuesto?: string;
  impactoTecnico?: string;
  impactoNegocio?: string;
  riesgos?: string;
  esfuerzoEstimado?: string;
  estado: ChangeRequestStatus;
  probabilidadRiesgo?: number;
  revisadoPor?: User;
  fechaCreacion: Date;
}

export interface RequisitoVersionResponse {
  id: string;
  requisitoId: string;
  version: string;
  snapshotJson: string;
  changeRequestJustificacion: string;
  changeRequestEstado: string;
  creadoPorNombre: string;
  fechaCreacion: string;
}

export interface ChangeRequestRequest {
  requisitoId: string;
  solicitanteId: string;
  justificacion: string;
  textoPropuesto: string;
  impactoTecnico?: string;
  impactoNegocio?: string;
  riesgos?: string;
  esfuerzoEstimado?: string;
}

export interface ImpactMatrixItem {
  elementoId: string;
  titulo: string;
  tipoElemento: string;
  tipoRelacion: string;
  nivelImpacto: string;
  esfuerzoEstimado: string;
}

export interface ImpactMatrixResponse {
  riesgoProbabilidad: number;
  nivelRiesgoGeneral: string;
  items: ImpactMatrixItem[];
}

@Injectable({ providedIn: 'root' })
export class ChangeRequestService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  getChangeRequests(projectId: string, page = 0, size = 10): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(
      `${this.apiUrl}/projects/${projectId}/change-requests?page=${page}&size=${size}&sort=fechaCreacion,desc`
    );
  }

  createChangeRequest(projectId: string, requisitoId: string, req: ChangeRequestRequest): Observable<ApiResponse<ChangeRequest>> {
    return this.http.post<ApiResponse<ChangeRequest>>(
      `${this.apiUrl}/projects/${projectId}/change-requests/requirements/${requisitoId}`, req
    );
  }

  analyze(projectId: string, id: string, revisorId: string): Observable<ApiResponse<ChangeRequest>> {
    return this.http.put<ApiResponse<ChangeRequest>>(
      `${this.apiUrl}/projects/${projectId}/change-requests/${id}/analyze?revisorId=${revisorId}`, {}
    );
  }

  approve(projectId: string, id: string, revisorId: string): Observable<ApiResponse<ChangeRequest>> {
    return this.http.put<ApiResponse<ChangeRequest>>(
      `${this.apiUrl}/projects/${projectId}/change-requests/${id}/approve?revisorId=${revisorId}`, {}
    );
  }

  reject(projectId: string, id: string, revisorId: string): Observable<ApiResponse<ChangeRequest>> {
    return this.http.put<ApiResponse<ChangeRequest>>(
      `${this.apiUrl}/projects/${projectId}/change-requests/${id}/reject?revisorId=${revisorId}`, {}
    );
  }

  getHistory(projectId: string, requisitoId: string): Observable<ApiResponse<RequisitoVersionResponse[]>> {
    return this.http.get<ApiResponse<RequisitoVersionResponse[]>>(`${this.apiUrl}/projects/${projectId}/change-requests/requirements/${requisitoId}/history`);
  }

  getImpactMatrix(projectId: string, requirementId: string): Observable<ApiResponse<ImpactMatrixResponse>> {
    return this.http.get<ApiResponse<ImpactMatrixResponse>>(`${this.apiUrl}/projects/${projectId}/change-requests/requirements/${requirementId}/impact`);
  }
}
