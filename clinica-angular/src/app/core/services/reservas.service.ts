import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Reserva, ReservaRequest } from '../models/reserva.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class ReservasService {
  private readonly api = inject(ApiService);

  crearReserva(datos: ReservaRequest): Observable<Reserva> {
    return this.api.post<Reserva>('/api/reservas', datos, {
      error: 'No se pudo crear la reserva',
      leerError: true,
    });
  }

  obtenerMisReservas(): Observable<Reserva[]> {
    return this.api.get<Reserva[]>('/api/reservas/mis-reservas', {
      error: 'No se pudo obtener tu historial de reservas',
    });
  }

  cancelarReserva(id: number): Observable<Reserva> {
    return this.api.put<Reserva>(`/api/reservas/${id}/cancelar`, null, {
      error: 'No se pudo cancelar la reserva',
      leerError: true,
    });
  }

  obtenerTodasReservas(): Observable<Reserva[]> {
    return this.api.get<Reserva[]>('/api/admin/reservas', {
      error: 'No se pudo obtener la lista de reservas',
    });
  }

  cancelarReservaAdmin(id: number): Observable<Reserva> {
    return this.api.put<Reserva>(`/api/admin/reservas/${id}/cancelar`, null, {
      error: 'No se pudo cancelar la reserva',
      leerError: true,
    });
  }

  crearReservaAdmin(pacienteId: number, datos: ReservaRequest): Observable<Reserva> {
    return this.api.post<Reserva>('/api/admin/reservas', datos, {
      params: { pacienteId },
      error: 'No se pudo agendar la cita',
      leerError: true,
    });
  }

  actualizarReservaAdmin(id: number, datos: ReservaRequest): Observable<Reserva> {
    return this.api.put<Reserva>(`/api/admin/reservas/${id}`, datos, {
      error: 'No se pudo modificar la cita',
      leerError: true,
    });
  }

  marcarNoAsistio(id: number): Observable<Reserva> {
    return this.api.put<Reserva>(`/api/admin/reservas/${id}/no-asistio`, null, {
      error: 'No se pudo marcar la cita como no asistida',
      leerError: true,
    });
  }
}
