import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

export interface ChangeRequestCreate {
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

export interface RequisitoVersionResponse {
  id: string;
  version: string;
  snapshotJson: string;
  fechaCreacion: string;
  creadoPorNombre: string;
  changeRequestJustificacion?: string;
  changeRequestEstado?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ChangeRequestService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  create(projectId: string, requirementId: string, req: ChangeRequestCreate, solicitanteId: string): Observable<any> {
    const payload = { ...req, solicitanteId };
    return this.http.post(`${this.apiUrl}/projects/${projectId}/change-requests/requirements/${requirementId}`, payload);
  }

  getImpactMatrix(projectId: string, requirementId: string): Observable<{data: ImpactMatrixResponse}> {
    return this.http.get<{data: ImpactMatrixResponse}>(`${this.apiUrl}/projects/${projectId}/change-requests/requirements/${requirementId}/impact`);
  }

  approve(projectId: string, id: string, revisorId: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/projects/${projectId}/change-requests/${id}/approve?revisorId=${revisorId}`, {});
  }
}
