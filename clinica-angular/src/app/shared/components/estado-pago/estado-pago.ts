import { Component, computed, input } from '@angular/core';
import { EstadoPago } from '../../../core/models/pago.model';

const ETIQUETAS: Record<EstadoPago, string> = {
  PENDIENTE: 'Por pagar',
  PAGADO: 'Pagado',
  ANULADO: 'Anulado',
  REEMBOLSADO: 'Reembolsado',
};

@Component({
  selector: 'app-estado-pago',
  template: `<span class="estado" [class]="clase()">{{ etiqueta() }}</span>`,
})
export class EstadoPagoBadge {
  readonly estado = input.required<EstadoPago>();

  protected readonly etiqueta = computed(() => ETIQUETAS[this.estado()]);
  protected readonly clase = computed(() => this.estado().toLowerCase());
}
