import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Conteo, Reporte } from '../../../core/models/reporte.model';
import { ReportesService } from '../../../core/services/reportes.service';
import { Card } from '../../../shared/components/card/card';

const ETIQUETAS_ESTADO: Record<string, string> = {
  PENDIENTE: 'Pendiente',
  ATENDIDA: 'Atendida',
  CANCELADA: 'Cancelada',
  NO_ASISTIO: 'No asistió',
};

function maximo(filas: Conteo[]): number {
  return filas.length > 0 ? Math.max(...filas.map((fila) => fila.total)) : 1;
}

function dinero(monto: number | undefined): string {
  return `S/ ${(monto ?? 0).toFixed(2)}`;
}

@Component({
  selector: 'app-admin-panel',
  imports: [Card, RouterLink],
  templateUrl: './admin-panel.html',
})
export class AdminPanel {
  protected readonly reporte = signal<Reporte | null>(null);
  protected readonly cargando = signal(true);
  protected readonly error = signal('');
  protected readonly citasHoy = computed(() => String(this.reporte()?.citasHoy ?? 0));
  protected readonly pendientesPorAtender = computed(() =>
    String(this.reporte()?.pendientesPorAtender ?? 0),
  );
  protected readonly atenciones = computed(() =>
    String(this.reporte()?.atencionesRegistradas ?? 0),
  );
  protected readonly totalReservas = computed(() => String(this.reporte()?.totalReservas ?? 0));
  protected readonly recaudado = computed(() => dinero(this.reporte()?.recaudado));
  protected readonly porCobrar = computed(() => dinero(this.reporte()?.porCobrar));
  protected readonly porEstado = computed<Conteo[]>(() =>
    (this.reporte()?.porEstado ?? []).map((fila) => ({
      ...fila,
      etiqueta: ETIQUETAS_ESTADO[fila.etiqueta] ?? fila.etiqueta,
    })),
  );
  protected readonly maximoServicio = computed(() => maximo(this.reporte()?.porServicio ?? []));
  protected readonly maximoEstado = computed(() => maximo(this.porEstado()));
  private readonly reportesService = inject(ReportesService);

  constructor() {
    this.reportesService
      .obtenerReporte()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (reporte) => {
          this.reporte.set(reporte);
          this.cargando.set(false);
        },
        error: (err: Error) => {
          this.error.set(err.message);
          this.cargando.set(false);
        },
      });
  }
}
