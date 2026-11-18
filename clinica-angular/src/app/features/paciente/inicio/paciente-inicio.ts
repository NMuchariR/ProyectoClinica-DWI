import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Atencion } from '../../../core/models/atencion.model';
import { Pago, puedePagar } from '../../../core/models/pago.model';
import { Reserva } from '../../../core/models/reserva.model';
import { AtencionesService } from '../../../core/services/atenciones.service';
import { NotificacionesService } from '../../../core/services/notificaciones.service';
import { PagosService } from '../../../core/services/pagos.service';
import { ReservasService } from '../../../core/services/reservas.service';
import { SesionService } from '../../../core/services/sesion.service';
import { EstadoReservaBadge } from '../../../shared/components/estado-reserva/estado-reserva';
import { FechaHoraPipe } from '../../../shared/pipes/fecha-hora.pipe';

interface TarjetaResumen {
  valor: string;
  detalle: string;
}

@Component({
  selector: 'app-paciente-inicio',
  imports: [RouterLink, FechaHoraPipe, EstadoReservaBadge],
  templateUrl: './paciente-inicio.html',
})
export class PacienteInicio {
  protected readonly noLeidas = inject(NotificacionesService).noLeidas;
  protected readonly reservas = signal<Reserva[]>([]);
  protected readonly pagos = signal<Pago[] | null>(null);
  protected readonly atenciones = signal<Atencion[] | null>(null);
  protected readonly error = signal('');
  protected readonly errorPagos = signal(false);
  protected readonly errorAtenciones = signal(false);
  protected readonly proximasReservas = computed(() =>
    this.reservas()
      .filter(
        (reserva) => reserva.estado === 'PENDIENTE' && new Date(reserva.fechaHora) > new Date(),
      )
      .sort((a, b) => new Date(a.fechaHora).getTime() - new Date(b.fechaHora).getTime()),
  );
  protected readonly citasRecientes = computed(() =>
    [...this.reservas()]
      .sort((a, b) => new Date(b.fechaHora).getTime() - new Date(a.fechaHora).getTime())
      .slice(0, 4),
  );
  protected readonly citaDestacada = computed(() => {
    const cita = this.proximasReservas()[0];
    if (!cita) {
      return null;
    }
    const fecha = new Date(cita.fechaHora);
    return {
      cita,
      mes: fecha.toLocaleDateString('es-PE', { month: 'short' }).toUpperCase(),
      dia: fecha.getDate(),
      diaSemana: fecha.toLocaleDateString('es-PE', { weekday: 'long' }),
    };
  });
  protected readonly tarjetaPagos = computed<TarjetaResumen>(() => {
    if (this.errorPagos()) {
      return { valor: '—', detalle: 'No se pudieron cargar tus pagos' };
    }
    const pagos = this.pagos();
    if (pagos === null) {
      return { valor: '—', detalle: 'Cargando...' };
    }
    const pendientes = pagos.filter((pago) => puedePagar(pago));
    const monto = pendientes.reduce((suma, pago) => suma + pago.monto, 0);
    return {
      valor: `S/ ${monto.toFixed(2)}`,
      detalle:
        pendientes.length === 0
          ? 'Estás al día con tus pagos'
          : `${pendientes.length} ${pendientes.length === 1 ? 'cita pendiente' : 'citas pendientes'} de pago`,
    };
  });
  protected readonly tarjetaAtencion = computed<TarjetaResumen>(() => {
    if (this.errorAtenciones()) {
      return { valor: '—', detalle: 'No se pudo cargar tu historial' };
    }
    const atenciones = this.atenciones();
    if (atenciones === null) {
      return { valor: '—', detalle: 'Cargando...' };
    }
    const ultima = atenciones[0];
    if (!ultima) {
      return { valor: 'Sin atenciones', detalle: 'Aún no tienes consultas registradas' };
    }
    const diagnostico =
      ultima.diagnostico.length > 60 ? `${ultima.diagnostico.slice(0, 57)}...` : ultima.diagnostico;
    return {
      valor: ultima.servicioNombre,
      detalle: `${new Date(ultima.fechaHoraCita).toLocaleDateString('es-PE')} · ${diagnostico}`,
    };
  });
  private readonly reservasService = inject(ReservasService);
  private readonly pagosService = inject(PagosService);
  private readonly atencionesService = inject(AtencionesService);
  private readonly sesion = inject(SesionService).obtener();
  protected readonly nombre = this.sesion?.nombre ?? '';

  constructor() {
    this.reservasService
      .obtenerMisReservas()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (reservas) => this.reservas.set(reservas),
        error: (err: Error) => this.error.set(err.message),
      });

    this.pagosService
      .obtenerMios()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (pagos) => this.pagos.set(pagos),
        error: () => this.errorPagos.set(true),
      });

    this.atencionesService
      .obtenerMias()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (atenciones) => this.atenciones.set(atenciones),
        error: () => this.errorAtenciones.set(true),
      });
  }
}
