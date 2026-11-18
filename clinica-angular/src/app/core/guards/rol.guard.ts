import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Rol } from '../models/auth.model';
import { SesionService } from '../services/sesion.service';

export const rolGuard =
  (rolPermitido: Rol): CanActivateFn =>
  () => {
    const sesion = inject(SesionService).obtener();
    const router = inject(Router);

    if (sesion?.rol === rolPermitido) {
      return true;
    }
    if (!sesion) {
      return router.parseUrl('/login');
    }
    return router.parseUrl(sesion.rol === 'ADMINISTRADOR' ? '/admin' : '/paciente');
  };
