import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Redirigir raíz a dashboard
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },

  // Rutas públicas (auth)
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then(
        (m) => m.LoginComponent
      ),
  },

  // Rutas protegidas
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./features/dashboard/dashboard.routes').then(
        (m) => m.dashboardRoutes
      ),
  },
  {
    path: 'projects',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./features/projects/projects.routes').then(
        (m) => m.projectsRoutes
      ),
  },

  // TODO: Agregar rutas para export, profile, etc.

  // Ruta comodín (404)
  { path: '**', redirectTo: '/dashboard' },
];
