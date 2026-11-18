import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { SesionService } from '../services/sesion.service';

export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const sesion = inject(SesionService).obtener();

  if (!sesion || req.url.startsWith('/api/auth')) {
    return next(req);
  }

  return next(req.clone({ setHeaders: { Authorization: `Bearer ${sesion.token}` } }));
};
