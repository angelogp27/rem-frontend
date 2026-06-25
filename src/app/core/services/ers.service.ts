import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models';

export interface ErsData {
  ersMarkdown: string;
}

@Injectable({ providedIn: 'root' })
export class ErsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  /** Obtener el documento ERS en Markdown */
  getErs(projectId: string): Observable<ApiResponse<ErsData>> {
    return this.http.get<ApiResponse<ErsData>>(
      `${this.apiUrl}/projects/${projectId}/ers`
    );
  }

  /** Guardar el documento ERS en Markdown */
  saveErs(projectId: string, ersMarkdown: string): Observable<ApiResponse<ErsData>> {
    return this.http.put<ApiResponse<ErsData>>(
      `${this.apiUrl}/projects/${projectId}/ers`,
      { ersMarkdown }
    );
  }
}
