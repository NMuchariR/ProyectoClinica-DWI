import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, OperatorFunction, throwError } from 'rxjs';

export interface OpcionesSolicitud {
  error?: string;
  leerError?: boolean;
  params?: Record<string, string | number>;
}

const MENSAJE_POR_DEFECTO = 'No se pudo completar la solicitud';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  get<T>(ruta: string, opciones: OpcionesSolicitud = {}): Observable<T> {
    return this.http.get<T>(ruta, { params: opciones.params }).pipe(this.manejarError<T>(opciones));
  }

  post<T>(ruta: string, datos: unknown, opciones: OpcionesSolicitud = {}): Observable<T> {
    return this.http
      .post<T>(ruta, datos, { params: opciones.params })
      .pipe(this.manejarError<T>(opciones));
  }

  put<T>(ruta: string, datos: unknown, opciones: OpcionesSolicitud = {}): Observable<T> {
    return this.http
      .put<T>(ruta, datos, { params: opciones.params })
      .pipe(this.manejarError<T>(opciones));
  }

  eliminar(ruta: string, opciones: OpcionesSolicitud = {}): Observable<void> {
    return this.http.delete(ruta, { params: opciones.params, responseType: 'text' }).pipe(
      map(() => undefined),
      this.manejarError<void>(opciones),
    );
  }

  private manejarError<T>(opciones: OpcionesSolicitud): OperatorFunction<T, T> {
    return catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) {
        return throwError(() => error);
      }
      const textoDelBackend =
        opciones.leerError && typeof error.error === 'string' ? error.error : '';
      const mensaje = textoDelBackend || opciones.error || MENSAJE_POR_DEFECTO;
      return throwError(() => new Error(mensaje));
    });
  }
}
