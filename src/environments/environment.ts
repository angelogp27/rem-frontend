export const environment = {
  production: false,
  // URL base del backend API (Spring Boot)
  apiUrl: 'http://localhost:8080/api',
  // URL de autenticación
  authUrl: 'http://localhost:8080/api/auth',
  // Tiempo de expiración del token (ms) - margen para refresh
  tokenRefreshMargin: 30000, // 30 segundos antes de expirar
};
