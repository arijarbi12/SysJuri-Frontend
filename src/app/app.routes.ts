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


export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },

  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'reset-password', component: ResetPasswordComponent },

  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'forbidden', component: ForbiddenComponent },



 {
  path: 'admin/users',
  component: AdminUsersComponent,
  pathMatch: 'full',
  canActivate: [authGuard, roleGuard],
  data: { roles: ['ADMIN'] }
},
{
  path: 'admin/users/new',
  component: AdminUserCreateComponent,
  canActivate: [authGuard, roleGuard],
  data: { roles: ['ADMIN'] }
},

 {
  path: 'admin/users/:id/edit',
  loadComponent: () =>
    import('./pages/admin/admin-user-edit.component')
      .then(m => m.AdminUserEditComponent),
  canActivate: [authGuard, roleGuard],
  data: { roles: ['ADMIN'] }
},
{
  path: 'admin/users/:id',
  loadComponent: () =>
    import('./pages/admin/admin-user-details.component')
      .then(m => m.AdminUserDetailsComponent),
  canActivate: [authGuard, roleGuard],
  data: { roles: ['ADMIN'] }
},
  {
    path: 'admin/maintenance',
    component: AdminMaintenanceComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN'] }
  },
  {
    path: 'admin/audit',
    component: AdminAuditComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN'] }
  },

  { path: '**', redirectTo: '' }
];