import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Atencion, AtencionRequest } from '../models/atencion.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class AtencionesService {
  private readonly api = inject(ApiService);

  obtenerMias(): Observable<Atencion[]> {
    return this.api.get<Atencion[]>('/api/atenciones/mias', {
      error: 'No se pudo obtener tu historial clínico',
    });
  }

  obtenerTodas(): Observable<Atencion[]> {
    return this.api.get<Atencion[]>('/api/admin/atenciones', {
      error: 'No se pudo obtener el historial de atenciones',
    });
  }

  registrar(reservaId: number, datos: AtencionRequest): Observable<Atencion> {
    return this.api.post<Atencion>(`/api/admin/atenciones/reserva/${reservaId}`, datos, {
      error: 'No se pudo registrar la atención',
      leerError: true,
    });
  }

  actualizar(id: number, datos: AtencionRequest): Observable<Atencion> {
    return this.api.put<Atencion>(`/api/admin/atenciones/${id}`, datos, {
      error: 'No se pudo actualizar la atención',
      leerError: true,
    });
  }
}
