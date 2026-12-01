import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  EstadoPago,
  etiquetaMetodo,
  MetodoPago,
  Pago,
  puedePagar,
} from '../../../core/models/pago.model';
import { PagosService } from '../../../core/services/pagos.service';
import { ComprobantePago } from '../../../shared/components/comprobante-pago/comprobante-pago';
import { EstadoPagoBadge } from '../../../shared/components/estado-pago/estado-pago';
import { FechaHoraPipe } from '../../../shared/pipes/fecha-hora.pipe';

type FiltroEstado = 'TODOS' | EstadoPago;

@Component({
  selector: 'app-admin-pagos',
  imports: [ReactiveFormsModule, FechaHoraPipe, EstadoPagoBadge, ComprobantePago],
  templateUrl: './admin-pagos.html',
})
export class AdminPagos {
  protected readonly etiquetaMetodo = etiquetaMetodo;
  protected readonly puedePagar = puedePagar;
  protected readonly pagos = signal<Pago[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal('');
  protected readonly mensaje = signal('');
  protected readonly procesando = signal(false);
  protected readonly pagoARegistrar = signal<Pago | null>(null);
  protected readonly comprobante = signal<Pago | null>(null);
  protected readonly metodo = new FormControl<MetodoPago>('EFECTIVO', { nonNullable: true });
  protected readonly busqueda = new FormControl('', { nonNullable: true });
  protected readonly filtroEstado = new FormControl<FiltroEstado>('TODOS', { nonNullable: true });
  protected readonly recaudado = computed(() =>
    this.pagos()
      .filter((pago) => pago.estado === 'PAGADO')
      .reduce((suma, pago) => suma + pago.monto, 0),
  );
  protected readonly porCobrar = computed(() =>
    this.pagos()
      .filter((pago) => puedePagar(pago))
      .reduce((suma, pago) => suma + pago.monto, 0),
  );
  private readonly pagosService = inject(PagosService);
  private readonly textoBusqueda = toSignal(this.busqueda.valueChanges, { initialValue: '' });
  private readonly estadoFiltrado = toSignal(this.filtroEstado.valueChanges, {
    initialValue: 'TODOS' as FiltroEstado,
  });
  protected readonly visibles = computed(() => {
    const consulta = this.textoBusqueda().trim().toLocaleLowerCase('es-PE');
    const estado = this.estadoFiltrado();
    return this.pagos().filter(
      (pago) =>
        (estado === 'TODOS' || pago.estado === estado) &&
        (!consulta ||
          `${pago.pacienteNombre} ${pago.pacienteCorreo}`
            .toLocaleLowerCase('es-PE')
            .includes(consulta)),
    );
  });

  constructor() {
    this.pagosService
      .obtenerTodos()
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

  protected elegirRegistro(pago: Pago): void {
    this.limpiarMensajes();
    this.comprobante.set(null);
    this.pagoARegistrar.set(pago);
    this.metodo.setValue('EFECTIVO');
  }

  protected cancelarRegistro(): void {
    this.pagoARegistrar.set(null);
  }

  protected confirmarRegistro(): void {
    const pago = this.pagoARegistrar();
    if (!pago || this.procesando()) {
      return;
    }

    this.limpiarMensajes();
    this.procesando.set(true);

    this.pagosService.registrar(pago.id, this.metodo.value).subscribe({
      next: (actualizado) => {
        this.reemplazar(actualizado);
        this.pagoARegistrar.set(null);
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

  protected anular(pago: Pago): void {
    const motivo = window.prompt(`Motivo para anular el pago ${pago.codigoComprobante}:`);
    if (!motivo || !motivo.trim()) {
      return;
    }

    this.limpiarMensajes();
    this.pagosService.anular(pago.id, motivo.trim()).subscribe({
      next: (actualizado) => {
        this.reemplazar(actualizado);
        if (this.comprobante()?.id === actualizado.id) {
          this.comprobante.set(null);
        }
        this.mensaje.set('Pago anulado correctamente');
      },
      error: (err: Error) => this.error.set(err.message),
    });
  }

  protected verComprobante(pago: Pago): void {
    this.limpiarMensajes();
    this.pagoARegistrar.set(null);
    this.comprobante.set(pago);
  }

  protected cerrarComprobante(): void {
    this.comprobante.set(null);
  }

  private reemplazar(actualizado: Pago): void {
    this.pagos.update((lista) =>
      lista.map((item) => (item.id === actualizado.id ? actualizado : item)),
    );
  }

  private limpiarMensajes(): void {
    this.error.set('');
    this.mensaje.set('');
  }
}
