import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { SesionService } from '../services/sesion.service';

export const sesionVencidaInterceptor: HttpInterceptorFn = (req, next) => {
  const sesion = inject(SesionService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        req.headers.has('Authorization')
      ) {
        sesion.cerrar();
        sesion.marcarSesionVencida();
        router.navigateByUrl('/login');
        return throwError(() => new Error('Tu sesión expiró. Inicia sesión nuevamente'));
      }
      return throwError(() => error);
    }),
  );
};
