/** Respuesta genérica de la API REST del backend */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

/** Modelo de paginación compatible con Spring Data Page */
export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}
