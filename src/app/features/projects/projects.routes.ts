import { Routes } from '@angular/router';

export const projectsRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./project-list/project-list.component').then(
        (m) => m.ProjectListComponent
      ),
  },
  {
    path: ':projectId',
    loadComponent: () =>
      import('./project-detail/project-detail.component').then(
        (m) => m.ProjectDetailComponent
      ),
  },
  {
    path: ':projectId/change-requests/new',
    loadComponent: () =>
      import('../changes/change-request-select/change-request-select').then(
        (m) => m.ChangeRequestSelectComponent
      ),
  },
  {
    path: ':projectId/requirements/:requirementId/change-requests/new',
    loadComponent: () =>
      import('../changes/change-request-create/change-request-create').then(
        (m) => m.ChangeRequestCreateComponent
      ),
  },
  {
    path: ':projectId/requirements/:requirementId/history',
    loadComponent: () =>
      import('../changes/change-history/change-history').then(
        (m) => m.ChangeHistoryComponent
      ),
  },
  // La ruta de requisitos estará dentro del proyecto, pero en la UI lo manejamos con Tabs
];
