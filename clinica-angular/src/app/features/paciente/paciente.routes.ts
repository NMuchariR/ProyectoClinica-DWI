import { Routes } from '@angular/router';
import { Notificaciones } from '../notificaciones/notificaciones';
import { PacienteCalendario } from './calendario/paciente-calendario';
import { PacienteHistorial } from './historial/paciente-historial';
import { PacienteInicio } from './inicio/paciente-inicio';
import { PacientePagos } from './pagos/paciente-pagos';
import { PacienteReservas } from './reservas/paciente-reservas';

export const PACIENTE_ROUTES: Routes = [
  { path: '', component: PacienteInicio },
  { path: 'reservas', component: PacienteReservas },
  { path: 'calendario', component: PacienteCalendario },
  { path: 'pagos', component: PacientePagos },
  { path: 'historial', component: PacienteHistorial },
  { path: 'notificaciones', component: Notificaciones },
];
