import { Routes } from '@angular/router';
import { Notificaciones } from '../notificaciones/notificaciones';
import { AdminAtencion } from './atencion/admin-atencion';
import { AdminCitas } from './citas/admin-citas';
import { AdminHistorial } from './historial/admin-historial';
import { AdminPagos } from './pagos/admin-pagos';
import { AdminPanel } from './panel/admin-panel';
import { AdminServicios } from './servicios/admin-servicios';
import { AdminUsuarios } from './usuarios/admin-usuarios';

export const ADMIN_ROUTES: Routes = [
  { path: '', component: AdminPanel },
  { path: 'reservas', component: AdminCitas },
  { path: 'historial', component: AdminHistorial },
  { path: 'pagos', component: AdminPagos },
  { path: 'atencion/:reservaId', component: AdminAtencion },
  { path: 'servicios', component: AdminServicios },
  { path: 'usuarios', component: AdminUsuarios },
  { path: 'notificaciones', component: Notificaciones },
];
