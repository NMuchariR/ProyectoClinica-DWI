import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Reserva } from '../../../core/models/reserva.model';
import { ReservasService } from '../../../core/services/reservas.service';
import { FechaHoraPipe } from '../../../shared/pipes/fecha-hora.pipe';
import { EstadoReservaBadge } from '../../../shared/components/estado-reserva/estado-reserva';
import { claveFecha } from '../../../shared/utils/fechas';

interface DiaCalendario {
  numero: number;
  clave: string;
  total: number;
  tienePendientes: boolean;
}

const FORMATO_MES = new Intl.DateTimeFormat('es-PE', { month: 'long', year: 'numeric' });

function porFecha(a: Reserva, b: Reserva): number {
  return new Date(a.fechaHora).getTime() - new Date(b.fechaHora).getTime();
}

@Component({
  selector: 'app-paciente-calendario',
  imports: [RouterLink, FechaHoraPipe, EstadoReservaBadge],
  templateUrl: './paciente-calendario.html',
})
export class PacienteCalendario {
  protected readonly diasSemana = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  protected readonly hoy = claveFecha(new Date());
  protected readonly reservas = signal<Reserva[]>([]);
  protected readonly error = signal('');
  protected readonly mesActual = signal(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  protected readonly fechaElegida = signal(claveFecha(new Date()));
  protected readonly tituloMes = computed(() => FORMATO_MES.format(this.mesActual()));
  protected readonly tituloDia = computed(() =>
    new Date(`${this.fechaElegida()}T12:00:00`).toLocaleDateString('es-PE', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }),
  );
  protected readonly proximasCitas = computed(() =>
    this.reservas()
      .filter(
        (reserva) => reserva.estado === 'PENDIENTE' && new Date(reserva.fechaHora) >= new Date(),
      )
      .sort(porFecha)
      .slice(0, 5),
  );
  private readonly reservasService = inject(ReservasService);
  private readonly reservasPorDia = computed(() => {
    const agrupadas = new Map<string, Reserva[]>();
    for (const reserva of this.reservas()) {
      const clave = claveFecha(new Date(reserva.fechaHora));
      agrupadas.set(clave, [...(agrupadas.get(clave) ?? []), reserva]);
    }
    return agrupadas;
  });
  protected readonly dias = computed<(DiaCalendario | null)[]>(() => {
    const mes = this.mesActual();
    const agrupadas = this.reservasPorDia();
    const primerDia = new Date(mes.getFullYear(), mes.getMonth(), 1);
    const desplazamiento = (primerDia.getDay() + 6) % 7;
    const cantidadDias = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();

    return Array.from({ length: 42 }, (_, indice) => {
      const numero = indice - desplazamiento + 1;
      if (numero < 1 || numero > cantidadDias) {
        return null;
      }
      const clave = claveFecha(new Date(mes.getFullYear(), mes.getMonth(), numero));
      const delDia = agrupadas.get(clave) ?? [];
      return {
        numero,
        clave,
        total: delDia.length,
        tienePendientes: delDia.some((reserva) => reserva.estado === 'PENDIENTE'),
      };
    });
  });
  protected readonly reservasDelDia = computed(() =>
    [...(this.reservasPorDia().get(this.fechaElegida()) ?? [])].sort(porFecha),
  );

  constructor() {
    this.reservasService
      .obtenerMisReservas()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (reservas) => this.reservas.set(reservas),
        error: (err: Error) => this.error.set(err.message),
      });
  }

  protected cambiarMes(cantidad: number): void {
    this.mesActual.update(
      (actual) => new Date(actual.getFullYear(), actual.getMonth() + cantidad, 1),
    );
  }

  protected elegirDia(clave: string): void {
    this.fechaElegida.set(clave);
  }

  protected irACita(reserva: Reserva): void {
    const fecha = new Date(reserva.fechaHora);
    this.mesActual.set(new Date(fecha.getFullYear(), fecha.getMonth(), 1));
    this.fechaElegida.set(claveFecha(fecha));
  }

  protected horaDe(fechaHora: string): string {
    return new Date(fechaHora).toLocaleTimeString('es-PE', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
