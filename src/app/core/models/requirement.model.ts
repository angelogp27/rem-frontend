import { User } from './user.model';
import { Stakeholder } from '../services/stakeholder.service';

/** Tipo de requisito */
export type RequirementType = 'RF' | 'RNF';

/** Estado del requisito (flujo de vida) */
export type RequirementStatus = 'REGISTRADO' | 'EN_ANALISIS' | 'VALIDADO' | 'APROBADO';

/** Prioridad del requisito */
export type RequirementPriority = 'BAJA' | 'MEDIA' | 'ALTA' | 'CRITICA';

/** Modelo de requisito */
export interface Requirement {
  id: string;
  codigo: string;
  tipo: RequirementType;
  descripcion: string;
  necesidadCubierta?: string;
  iteracionSprint?: string;
  criteriosAceptacion?: string;
  solicitante: User;
  estado: RequirementStatus;
  prioridad: RequirementPriority;
  costoEstimado: number;
  asignadoA?: User;
  nivelCeremonia?: 'ALTA' | 'BAJA';
  detallesCasoUso?: any;
  stakeholders?: Stakeholder[];
  fechaCreacion: Date;
}

/** DTO para crear/editar requisito */
export interface RequirementRequest {
  tipo: RequirementType;
  descripcion: string;
  necesidadCubierta?: string;
  iteracionSprint?: string;
  criteriosAceptacion?: string;
  solicitanteId: string;
  prioridad: RequirementPriority;
  costoEstimado: number;
  asignadoAId?: string;
  nivelCeremonia?: 'ALTA' | 'BAJA';
  detallesCasoUso?: any;
}
