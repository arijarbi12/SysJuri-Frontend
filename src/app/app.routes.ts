import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';

import { HomeComponent } from './pages/home.component';
import { LoginComponent } from './pages/login.component';
import { SignupComponent } from './pages/signup.component';
import { DashboardComponent } from './pages/dashboard.component';
import { ForbiddenComponent } from './pages/forbidden.component';
import { ProfileComponent } from './pages/profile.component';

import { AdminUsersComponent } from './pages/admin/admin-users.component';
import { AdminUserCreateComponent } from './pages/admin/admin-user-create.component';
import { AdminMaintenanceComponent } from './pages/admin/admin-maintenance.component';
import { AdminAuditComponent } from './pages/admin/admin-audit.component';

import { ForgotPasswordComponent } from './pages/forgot-password.component';
import { ResetPasswordComponent } from './pages/reset-password.component';

import { DossierListComponent } from './pages/dossier-list/dossier-list.component';
import { DossierFormComponent } from './pages/dossier-list/dossier-form.component';
import { DossierDetailComponent } from './pages/dossier-list/dossier-detail.component';
import { LayoutComponent } from './components/layout.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'reset-password', component: ResetPasswordComponent },
  { path: 'forbidden', component: ForbiddenComponent },

  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'profile', component: ProfileComponent },

      {
        path: 'admin/users',
        component: AdminUsersComponent,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] }
      },
      {
        path: 'admin/users/new',
        component: AdminUserCreateComponent,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] }
      },
      {
        path: 'admin/users/:id/edit',
        loadComponent: () =>
          import('./pages/admin/admin-user-edit.component').then(m => m.AdminUserEditComponent),
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] }
      },
      {
        path: 'admin/users/:id',
        loadComponent: () =>
          import('./pages/admin/admin-user-details.component').then(m => m.AdminUserDetailsComponent),
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] }
      },
      {
        path: 'admin/maintenance',
        component: AdminMaintenanceComponent,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] }
      },
      {
        path: 'admin/audit',
        component: AdminAuditComponent,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] }
      },

      { path: 'dossiers', component: DossierListComponent },
      { path: 'dossiers/new', component: DossierFormComponent },
      { path: 'dossiers/:id/edit', component: DossierFormComponent },
      { path: 'dossiers/:id', component: DossierDetailComponent },

      {
        path: 'task-dashboard',
        loadComponent: () =>
          import('./pages/Agenda/task-dashboard-page.component').then(m => m.TaskDashboardPageComponent)
      },
      {
        path: 'agenda',
        loadComponent: () =>
          import('./pages/Agenda/agenda-page.component').then(m => m.AgendaPageComponent)
      },
      {
        path: 'deadlines',
        loadComponent: () =>
          import('./pages/Agenda/deadline-page.component').then(m => m.DeadlinePageComponent)
      },

      {
        path: 'tasks',
        loadComponent: () =>
          import('./pages/task-management-page.component').then(m => m.TaskManagementPageComponent)
      },
      {
        path: 'client-notifications',
        loadComponent: () =>
          import('./pages/client-notification-page.component').then(m => m.ClientNotificationPageComponent)
      },
      {
        path: 'consultations',
        loadComponent: () =>
          import('./pages/consultation-page.component').then(m => m.ConsultationPageComponent)
      }
    ]
  },

  { path: '**', redirectTo: 'dashboard' }
];