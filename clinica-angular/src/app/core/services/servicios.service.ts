import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Servicio, ServicioRequest } from '../models/servicio.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class ServiciosService {
  private readonly api = inject(ApiService);

  obtenerServicios(): Observable<Servicio[]> {
    return this.api.get<Servicio[]>('/api/servicios', {
      error: 'No se pudo obtener la lista de servicios',
    });
  }

  crearServicio(datos: ServicioRequest): Observable<Servicio> {
    return this.api.post<Servicio>('/api/admin/servicios', datos, {
      error: 'No se pudo crear el servicio',
      leerError: true,
    });
  }

  actualizarServicio(id: number, datos: ServicioRequest): Observable<Servicio> {
    return this.api.put<Servicio>(`/api/admin/servicios/${id}`, datos, {
      error: 'No se pudo actualizar el servicio',
      leerError: true,
    });
  }

  eliminarServicio(id: number): Observable<void> {
    return this.api.eliminar(`/api/admin/servicios/${id}`, {
      error: 'No se pudo eliminar el servicio',
      leerError: true,
    });
  }
}
