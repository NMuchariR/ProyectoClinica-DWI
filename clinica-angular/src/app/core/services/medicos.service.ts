import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Medico } from '../models/medico.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class MedicosService {
  private readonly api = inject(ApiService);

  obtenerMedicos(): Observable<Medico[]> {
    return this.api.get<Medico[]>('/api/medicos', {
      error: 'No se pudo obtener la lista de médicos',
    });
  }

  obtenerMedicosDisponibles(
    fecha: string,
    hora: string,
    servicioId: number,
    sede: string,
    excluirReservaId?: number | null,
  ): Observable<Medico[]> {
    return this.api.get<Medico[]>('/api/medicos/disponibles', {
      params: this.armarParametros({ fecha, hora, servicioId, sede }, excluirReservaId),
      error: 'No se pudo consultar la disponibilidad de médicos',
    });
  }

  obtenerHorariosDisponibles(
    fecha: string,
    servicioId: number,
    sede: string,
    excluirReservaId?: number | null,
  ): Observable<string[]> {
    return this.api.get<string[]>('/api/medicos/horarios-disponibles', {
      params: this.armarParametros({ fecha, servicioId, sede }, excluirReservaId),
      error: 'No se pudo consultar los horarios disponibles',
    });
  }

  private armarParametros(
    base: Record<string, string | number>,
    excluirReservaId?: number | null,
  ): Record<string, string | number> {
    return excluirReservaId ? { ...base, excluirReservaId } : base;
  }
}
