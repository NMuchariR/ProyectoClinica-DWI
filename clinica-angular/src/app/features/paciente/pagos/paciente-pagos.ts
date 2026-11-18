import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { etiquetaMetodo, MetodoPago, Pago, puedePagar } from '../../../core/models/pago.model';
import { PagosService } from '../../../core/services/pagos.service';
import { ComprobantePago } from '../../../shared/components/comprobante-pago/comprobante-pago';
import { EstadoPagoBadge } from '../../../shared/components/estado-pago/estado-pago';
import { FechaHoraPipe } from '../../../shared/pipes/fecha-hora.pipe';

@Component({
  selector: 'app-paciente-pagos',
  imports: [ReactiveFormsModule, RouterLink, FechaHoraPipe, EstadoPagoBadge, ComprobantePago],
  templateUrl: './paciente-pagos.html',
})
export class PacientePagos {
  protected readonly etiquetaMetodo = etiquetaMetodo;
  protected readonly puedePagar = puedePagar;
  protected readonly pagos = signal<Pago[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal('');
  protected readonly mensaje = signal('');
  protected readonly procesando = signal(false);
  protected readonly pagoAPagar = signal<Pago | null>(null);
  protected readonly comprobante = signal<Pago | null>(null);
  protected readonly metodo = new FormControl<MetodoPago>('TARJETA', { nonNullable: true });
  protected readonly porPagar = computed(() =>
    this.pagos()
      .filter((pago) => puedePagar(pago))
      .reduce((suma, pago) => suma + pago.monto, 0),
  );
  protected readonly pagado = computed(() =>
    this.pagos()
      .filter((pago) => pago.estado === 'PAGADO')
      .reduce((suma, pago) => suma + pago.monto, 0),
  );
  private readonly pagosService = inject(PagosService);

  constructor() {
    this.pagosService
      .obtenerMios()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (lista) => {
          this.pagos.set(lista);
          this.cargando.set(false);
        },
        error: (err: Error) => {
          this.error.set(err.message);
          this.cargando.set(false);
        },
      });
  }

  protected elegirPago(pago: Pago): void {
    this.pagoAPagar.set(pago);
    this.comprobante.set(null);
    this.mensaje.set('');
    this.error.set('');
    this.metodo.setValue('TARJETA');
  }

  protected cancelarPago(): void {
    this.pagoAPagar.set(null);
  }

  protected confirmarPago(): void {
    const pago = this.pagoAPagar();
    if (!pago || this.procesando()) {
      return;
    }

    this.procesando.set(true);
    this.error.set('');

    this.pagosService.pagar(pago.id, this.metodo.value).subscribe({
      next: (actualizado) => {
        this.pagos.update((lista) =>
          lista.map((item) => (item.id === actualizado.id ? actualizado : item)),
        );
        this.pagoAPagar.set(null);
        this.comprobante.set(actualizado);
        this.mensaje.set('Pago registrado correctamente');
        this.procesando.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message);
        this.procesando.set(false);
      },
    });
  }

  protected verComprobante(pago: Pago): void {
    this.comprobante.set(pago);
    this.pagoAPagar.set(null);
    this.mensaje.set('');
  }

  protected cerrarComprobante(): void {
    this.comprobante.set(null);
  }
}
