/** Modelo de usuario del sistema */
export interface User {
  id: string;
  username: string;
  email: string;
  rol: 'ANALISTA' | 'JEFE_PROYECTO' | 'TECNICO' | 'STAKEHOLDER';
  activo: boolean;
}

/** Respuesta del endpoint de login */
export interface AuthResponse {
  token: string;
  expiresIn: number;
  user: User;
}

/** Request de login */
export interface LoginRequest {
  username: string;
  password: string;
}
