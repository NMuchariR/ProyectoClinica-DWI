import { Component, computed, input } from '@angular/core';
import { EstadoReserva } from '../../../core/models/reserva.model';

const ETIQUETAS: Record<EstadoReserva, string> = {
  PENDIENTE: 'Pendiente',
  ATENDIDA: 'Atendida',
  CANCELADA: 'Cancelada',
  NO_ASISTIO: 'No asistió',
};

@Component({
  selector: 'app-estado-reserva',
  template: `<span class="estado" [class]="clase()">{{ etiqueta() }}</span>`,
})
export class EstadoReservaBadge {
  readonly estado = input.required<EstadoReserva>();

  protected readonly etiqueta = computed(() => ETIQUETAS[this.estado()]);
  protected readonly clase = computed(() => this.estado().toLowerCase());
}
