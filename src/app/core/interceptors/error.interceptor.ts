import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

/** Interceptor funcional: captura errores HTTP y maneja 401/403 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const authService = inject(AuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      switch (error.status) {
        case 401:
          // Token expirado o inválido
          authService.logout();
          break;
        case 403:
          console.error('Acceso denegado: permisos insuficientes');
          router.navigate(['/dashboard']);
          break;
        case 0:
          console.error('Error de conexión: servidor no disponible');
          break;
      }
      return throwError(() => error);
    })
  );
};
