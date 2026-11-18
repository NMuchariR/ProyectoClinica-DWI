import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Atencion } from '../../../core/models/atencion.model';
import { Reserva } from '../../../core/models/reserva.model';
import { AtencionesService } from '../../../core/services/atenciones.service';
import { ReservasService } from '../../../core/services/reservas.service';
import { EstadoReservaBadge } from '../../../shared/components/estado-reserva/estado-reserva';
import { FechaHoraPipe } from '../../../shared/pipes/fecha-hora.pipe';

type CampoAtencion = 'diagnostico' | 'tratamiento' | 'receta' | 'observaciones';

@Component({
  selector: 'app-admin-atencion',
  imports: [ReactiveFormsModule, RouterLink, FechaHoraPipe, EstadoReservaBadge],
  templateUrl: './admin-atencion.html',
})
export class AdminAtencion {
  protected readonly reserva = signal<Reserva | null>(null);
  protected readonly atencion = signal<Atencion | null>(null);
  protected readonly cargando = signal(true);
  protected readonly guardando = signal(false);
  protected readonly enviado = signal(false);
  protected readonly error = signal('');
  protected readonly mensaje = signal('');
  protected readonly formulario = inject(NonNullableFormBuilder).group({
    diagnostico: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(500)]],
    tratamiento: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(1000)]],
    receta: ['', [Validators.maxLength(1000)]],
    observaciones: ['', [Validators.maxLength(500)]],
  });
  protected readonly puedeRegistrar = computed(() => {
    const cita = this.reserva();
    if (!cita) {
      return false;
    }
    if (this.atencion()) {
      return true;
    }
    return cita.estado === 'PENDIENTE' && new Date(cita.fechaHora) <= new Date();
  });
  protected readonly motivoBloqueo = computed(() =>
    this.reserva()?.estado === 'CANCELADA'
      ? 'Esta cita está cancelada, por lo que no admite una atención.'
      : 'La atención se podrá registrar desde la hora de la cita.',
  );
  private readonly route = inject(ActivatedRoute);
  private readonly reservasService = inject(ReservasService);
  private readonly atencionesService = inject(AtencionesService);

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('reservaId'));

    forkJoin({
      reservas: this.reservasService.obtenerTodasReservas(),
      atenciones: this.atencionesService.obtenerTodas(),
    })
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: ({ reservas, atenciones }) => {
          const cita = reservas.find((item) => item.id === id) ?? null;
          const existente = atenciones.find((item) => item.reservaId === id) ?? null;
          this.reserva.set(cita);
          this.atencion.set(existente);
          if (existente) {
            this.formulario.patchValue({
              diagnostico: existente.diagnostico,
              tratamiento: existente.tratamiento,
              receta: existente.receta ?? '',
              observaciones: existente.observaciones ?? '',
            });
          }
          if (!cita) {
            this.error.set('La cita indicada no existe');
          }
          this.cargando.set(false);
        },
        error: (err: Error) => {
          this.error.set(err.message);
          this.cargando.set(false);
        },
      });
  }

  protected mensajeError(campo: CampoAtencion): string {
    const control = this.formulario.controls[campo];
    if (!control.errors || !(control.touched || this.enviado())) {
      return '';
    }
    if (control.errors['required'] || control.errors['pattern']) {
      return 'Este campo es obligatorio';
    }
    if (control.errors['maxlength']) {
      return `Máximo ${control.errors['maxlength'].requiredLength} caracteres`;
    }
    return '';
  }

  protected guardar(): void {
    this.enviado.set(true);
    this.error.set('');
    this.mensaje.set('');

    const cita = this.reserva();
    if (!cita || this.guardando()) {
      return;
    }
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const datos = this.formulario.getRawValue();
    const existente = this.atencion();
    const peticion = existente
      ? this.atencionesService.actualizar(existente.id, datos)
      : this.atencionesService.registrar(cita.id, datos);

    this.guardando.set(true);
    peticion.subscribe({
      next: (guardada) => {
        this.atencion.set(guardada);
        this.reserva.set({ ...cita, estado: 'ATENDIDA' });
        this.mensaje.set(
          existente ? 'Atención actualizada correctamente' : 'Atención registrada correctamente',
        );
        this.guardando.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message);
        this.guardando.set(false);
      },
    });
  }
}
