import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, User } from '../models';

export interface ComentarioReview {
  id: string;
  requisitoId: string;
  usuario: User;
  contenido: string;
  fechaCreacion: Date;
}

export interface ComentarioReviewRequest {
  usuarioId: string;
  contenido: string;
}

export interface ChecklistValidacion {
  id: string;
  requisitoId: string;
  evaluador: User;
  esAtomico: boolean;
  esTestable: boolean;
  esFactible: boolean;
  noAmbiguo: boolean;
  esCompleto: boolean;
  observaciones?: string;
}

export interface ChecklistValidacionRequest {
  evaluadorId: string;
  esAtomico: boolean;
  esTestable: boolean;
  esFactible: boolean;
  noAmbiguo: boolean;
  esCompleto: boolean;
  observaciones?: string;
}

@Injectable({ providedIn: 'root' })
export class ValidationService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  // --- Peer Review ---
  getReviews(requisitoId: string): Observable<ApiResponse<ComentarioReview[]>> {
    return this.http.get<ApiResponse<ComentarioReview[]>>(
      `${this.apiUrl}/requirements/${requisitoId}/validation/reviews`
    );
  }

  addReview(requisitoId: string, req: ComentarioReviewRequest): Observable<ApiResponse<ComentarioReview>> {
    return this.http.post<ApiResponse<ComentarioReview>>(
      `${this.apiUrl}/requirements/${requisitoId}/validation/reviews`, req
    );
  }

  // --- Checklist ---
  getChecklist(requisitoId: string, evaluadorId: string): Observable<ApiResponse<ChecklistValidacion>> {
    return this.http.get<ApiResponse<ChecklistValidacion>>(
      `${this.apiUrl}/requirements/${requisitoId}/validation/checklist?evaluadorId=${evaluadorId}`
    );
  }

  saveChecklist(requisitoId: string, req: ChecklistValidacionRequest): Observable<ApiResponse<ChecklistValidacion>> {
    return this.http.put<ApiResponse<ChecklistValidacion>>(
      `${this.apiUrl}/requirements/${requisitoId}/validation/checklist`, req
    );
  }
}
