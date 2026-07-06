import { User } from './user.model';

/** Modelo de proyecto */
export interface Project {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string;
  jefeProyecto: User;
  analista: User;
  estado: 'ACTIVO' | 'PAUSADO' | 'CERRADO';
  fechaCreacion: Date;
}

/** DTO para crear/editar proyecto */
export interface ProjectRequest {
  nombre: string;
  descripcion: string;
  jefeProyectoId: string;
  analistaId: string;
}

export interface ProjectStatsDto {
  id: string;
  codigo: string;
  nombre: string;
  totalRequirements: number;
  approvedRequirements: number;
  pendingRequirements: number;
}

export interface DashboardStatsResponse {
  totalProjects: number;
  totalRequirements: number;
  approvedRequirements: number;
  pendingRequirements: number;
  projects: ProjectStatsDto[];
}
