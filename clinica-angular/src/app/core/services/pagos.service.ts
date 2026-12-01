import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MetodoPago, Pago } from '../models/pago.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class PagosService {
  private readonly api = inject(ApiService);

  obtenerMios(): Observable<Pago[]> {
    return this.api.get<Pago[]>('/api/pagos/mios', {
      error: 'No se pudieron obtener tus pagos',
    });
  }

  pagar(id: number, metodo: MetodoPago): Observable<Pago> {
    return this.api.post<Pago>(
      `/api/pagos/${id}/pagar`,
      { metodo },
      { error: 'No se pudo registrar el pago', leerError: true },
    );
  }

  obtenerTodos(): Observable<Pago[]> {
    return this.api.get<Pago[]>('/api/admin/pagos', {
      error: 'No se pudieron obtener los pagos',
    });
  }

  registrar(id: number, metodo: MetodoPago): Observable<Pago> {
    return this.api.post<Pago>(
      `/api/admin/pagos/${id}/registrar`,
      { metodo },
      { error: 'No se pudo registrar el pago', leerError: true },
    );
  }

  anular(id: number, motivo: string): Observable<Pago> {
    return this.api.put<Pago>(
      `/api/admin/pagos/${id}/anular`,
      { motivo },
      { error: 'No se pudo anular el pago', leerError: true },
    );
  }
}
