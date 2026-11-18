import { inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { AvisoRequest, Notificacion } from '../models/notificacion.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class NotificacionesService {
  readonly noLeidas = signal(0);
  private readonly api = inject(ApiService);

  actualizarContador(): void {
    this.api.get<number>('/api/notificaciones/no-leidas').subscribe({
      next: (total) => this.noLeidas.set(total),
      error: () => undefined,
    });
  }

  obtenerMias(): Observable<Notificacion[]> {
    return this.api.get<Notificacion[]>('/api/notificaciones', {
      error: 'No se pudieron obtener las notificaciones',
    });
  }

  marcarLeida(id: number): Observable<Notificacion> {
    return this.api.put<Notificacion>(
      `/api/notificaciones/${id}/leida`,
      {},
      { error: 'No se pudo marcar la notificación como leída', leerError: true },
    );
  }

  marcarTodasLeidas(): Observable<number> {
    return this.api.put<number>(
      '/api/notificaciones/leer-todas',
      {},
      { error: 'No se pudieron marcar las notificaciones como leídas' },
    );
  }

  enviarAviso(datos: AvisoRequest): Observable<{ enviados: number }> {
    return this.api.post<{ enviados: number }>('/api/admin/notificaciones', datos, {
      error: 'No se pudo enviar el aviso',
      leerError: true,
    });
  }
}
