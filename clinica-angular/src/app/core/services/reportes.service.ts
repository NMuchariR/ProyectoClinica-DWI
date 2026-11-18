import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Reporte } from '../models/reporte.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class ReportesService {
  private readonly api = inject(ApiService);

  obtenerReporte(): Observable<Reporte> {
    return this.api.get<Reporte>('/api/admin/reportes', {
      error: 'No se pudo obtener el reporte',
    });
  }
}
