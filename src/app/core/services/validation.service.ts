import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

export interface ValidationSessionCreateRequest {
  requisitoIds: string[];
  correosReviewers: string[];
}

export interface ValidationDecisionRequest {
  decision: string;
  observaciones: string;
}

export interface ValidationSessionReqResponse {
  requisitoId: string;
  codigo: string;
  titulo: string;
  descripcion: string;
  criteriosAceptacion: string[];
  estadoValidacion: string;
  observaciones: string;
}

export interface ValidationSessionResponse {
  id: string;
  proyectoId: string;
  titulo: string;
  estado: string;
  fechaCreacion: string;
  reviewers: string[];
  requisitos: ValidationSessionReqResponse[];
}

@Injectable({
  providedIn: 'root'
})
export class ValidationService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  createSession(projectId: string, req: ValidationSessionCreateRequest): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/projects/${projectId}/validation-sessions`, req);
  }

  listSessions(projectId: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/projects/${projectId}/validation-sessions`);
  }

  getSession(sessionId: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/validation-sessions/${sessionId}`);
  }

  submitDecision(sessionId: string, reqId: string, req: ValidationDecisionRequest): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/validation-sessions/${sessionId}/requirements/${reqId}/decision`, req);
  }

  pauseSession(sessionId: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/validation-sessions/${sessionId}/pause`, {});
  }

  deleteSession(sessionId: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/validation-sessions/${sessionId}`);
  }
}
