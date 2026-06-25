import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models';

export interface Stakeholder {
  id: string;
  nombre: string;
  rol: string;
  organizacion?: string;
  nivelInfluencia: string;
  contacto?: string;
  fechaCreacion: Date;
}

export interface StakeholderRequest {
  nombre: string;
  rol: string;
  organizacion?: string;
  nivelInfluencia?: string;
  contacto?: string;
}

@Injectable({ providedIn: 'root' })
export class StakeholderService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  getStakeholders(projectId: string): Observable<ApiResponse<Stakeholder[]>> {
    return this.http.get<ApiResponse<Stakeholder[]>>(
      `${this.apiUrl}/projects/${projectId}/stakeholders`
    );
  }

  createStakeholder(projectId: string, req: StakeholderRequest): Observable<ApiResponse<Stakeholder>> {
    return this.http.post<ApiResponse<Stakeholder>>(
      `${this.apiUrl}/projects/${projectId}/stakeholders`, req
    );
  }

  updateStakeholder(projectId: string, id: string, req: StakeholderRequest): Observable<ApiResponse<Stakeholder>> {
    return this.http.put<ApiResponse<Stakeholder>>(
      `${this.apiUrl}/projects/${projectId}/stakeholders/${id}`, req
    );
  }

  deleteStakeholder(projectId: string, id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(
      `${this.apiUrl}/projects/${projectId}/stakeholders/${id}`
    );
  }
}
