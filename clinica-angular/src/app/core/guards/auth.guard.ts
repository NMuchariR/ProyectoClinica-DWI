import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SesionService } from '../services/sesion.service';

export const authGuard: CanActivateFn = () => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  const actual = sesion.obtener();

  if (!actual) {
    return router.parseUrl('/login');
  }

  if (sesion.tokenVencido(actual.token)) {
    sesion.cerrar();
    sesion.marcarSesionVencida();
    return router.parseUrl('/login');
  }

  return true;
};
