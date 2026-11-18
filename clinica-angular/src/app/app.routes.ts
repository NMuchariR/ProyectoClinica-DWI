import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { rolGuard } from './core/guards/rol.guard';
import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { PanelLayout } from './layout/panel-layout/panel-layout';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'registro', component: Register },
  {
    path: 'admin',
    component: PanelLayout,
    canActivateChild: [authGuard, rolGuard('ADMINISTRADOR')],
    loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  {
    path: 'paciente',
    component: PanelLayout,
    canActivateChild: [authGuard, rolGuard('PACIENTE')],
    loadChildren: () =>
      import('./features/paciente/paciente.routes').then((m) => m.PACIENTE_ROUTES),
  },
  { path: '**', redirectTo: 'login' },
];
