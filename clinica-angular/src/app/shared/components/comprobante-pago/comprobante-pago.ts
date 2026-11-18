import { Component, input, output, signal } from '@angular/core';
import { etiquetaMetodo, Pago } from '../../../core/models/pago.model';
import { FechaHoraPipe } from '../../pipes/fecha-hora.pipe';
import { imprimirPagina } from '../../utils/imprimir';

@Component({
  selector: 'app-comprobante-pago',
  imports: [FechaHoraPipe],
  templateUrl: './comprobante-pago.html',
  styles: [':host { display: block; }'],
})
export class ComprobantePago {
  readonly pago = input.required<Pago>();
  readonly cerrar = output<void>();

  protected readonly imprimiendo = signal(false);
  protected readonly etiquetaMetodo = etiquetaMetodo;

  protected imprimir(): void {
    this.imprimiendo.set(true);
    imprimirPagina(() => this.imprimiendo.set(false));
  }
}
