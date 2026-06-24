import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Guard funcional basado en roles.
 * Uso: canActivate: [roleGuard('JEFE_PROYECTO', 'ANALISTA')]
 */
export function roleGuard(...allowedRoles: string[]): CanActivateFn {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const user = authService.getUser();

    if (user && allowedRoles.includes(user.rol)) {
      return true;
    }

    // Si no tiene el rol requerido, redirige al dashboard
    router.navigate(['/dashboard']);
    return false;
  };
}
