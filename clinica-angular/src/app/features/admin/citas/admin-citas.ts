import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import {
  distinctUntilChanged,
  finalize,
  forkJoin,
  map,
  merge,
  of,
  startWith,
  switchMap,
} from 'rxjs';
import { Medico } from '../../../core/models/medico.model';
import { Reserva, ReservaRequest } from '../../../core/models/reserva.model';
import { Servicio } from '../../../core/models/servicio.model';
import { Usuario } from '../../../core/models/usuario.model';
import { MedicosService } from '../../../core/services/medicos.service';
import { ReservasService } from '../../../core/services/reservas.service';
import { ServiciosService } from '../../../core/services/servicios.service';
import { UsuariosService } from '../../../core/services/usuarios.service';
import { FechaHoraPipe } from '../../../shared/pipes/fecha-hora.pipe';
import { EstadoReservaBadge } from '../../../shared/components/estado-reserva/estado-reserva';
import { RouterLink } from '@angular/router';
import { consultarConEstado, sinConsulta } from '../../../shared/utils/consulta';
import { fechaLocalISO } from '../../../shared/utils/fechas';

@Component({
  selector: 'app-admin-citas',
  imports: [ReactiveFormsModule, FechaHoraPipe, EstadoReservaBadge, RouterLink],
  templateUrl: './admin-citas.html',
})
export class AdminCitas {
  protected readonly reservas = signal<Reserva[]>([]);
  protected readonly usuarios = signal<Usuario[]>([]);
  protected readonly servicios = signal<Servicio[]>([]);
  protected readonly medicos = signal<Medico[]>([]);
  protected readonly editando = signal<Reserva | null>(null);
  protected readonly error = signal('');
  protected readonly mensaje = signal('');
  protected readonly guardando = signal(false);
  protected readonly fechaMinima = fechaLocalISO();
  protected readonly formulario = inject(NonNullableFormBuilder).group({
    pacienteId: [''],
    servicioId: [''],
    sede: [''],
    medicoId: [''],
    fecha: [''],
    hora: [''],
    motivoConsulta: [''],
  });
  protected readonly busqueda = new FormControl('', { nonNullable: true });
  protected readonly sedes = computed(() =>
    Array.from(
      new Set(
        this.medicos()
          .map((medico) => medico.sede)
          .filter((sede): sede is string => !!sede),
      ),
    ).sort(),
  );
  protected readonly servicioSeleccionado = computed(() =>
    this.servicios().find((servicio) => String(servicio.id) === this.valores().servicioId),
  );
  private readonly usuariosService = inject(UsuariosService);
  private readonly serviciosService = inject(ServiciosService);
  private readonly medicosService = inject(MedicosService);
  private readonly reservasService = inject(ReservasService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly textoBusqueda = toSignal(this.busqueda.valueChanges, { initialValue: '' });
  protected readonly consulta = computed(() =>
    this.textoBusqueda().trim().toLocaleLowerCase('es-PE'),
  );
  private restaurando = false;
  private readonly valores$ = this.formulario.valueChanges.pipe(
    startWith(null),
    map(() => this.formulario.getRawValue()),
  );
  protected readonly valores = toSignal(this.valores$, { requireSync: true });
  private readonly criterios = computed(() => ({
    ...this.valores(),
    editandoId: this.editando()?.id ?? null,
  }));
  private readonly criterios$ = toObservable(this.criterios);
  protected readonly horarios = toSignal(
    this.criterios$.pipe(
      map(({ servicioId, sede, fecha, editandoId }) => ({ servicioId, sede, fecha, editandoId })),
      distinctUntilChanged(
        (a, b) =>
          a.servicioId === b.servicioId &&
          a.sede === b.sede &&
          a.fecha === b.fecha &&
          a.editandoId === b.editandoId,
      ),
      switchMap(({ servicioId, sede, fecha, editandoId }) => {
        if (!servicioId || !sede || !fecha) {
          return of(sinConsulta<string>());
        }
        return consultarConEstado(
          this.medicosService.obtenerHorariosDisponibles(
            fecha,
            Number(servicioId),
            sede,
            editandoId,
          ),
          (mensaje) => this.error.set(mensaje),
        );
      }),
    ),
    { initialValue: sinConsulta<string>() },
  );
  protected readonly disponibilidad = toSignal(
    this.criterios$.pipe(
      map(({ servicioId, sede, fecha, hora, editandoId }) => ({
        servicioId,
        sede,
        fecha,
        hora,
        editandoId,
      })),
      distinctUntilChanged(
        (a, b) =>
          a.servicioId === b.servicioId &&
          a.sede === b.sede &&
          a.fecha === b.fecha &&
          a.hora === b.hora &&
          a.editandoId === b.editandoId,
      ),
      switchMap(({ servicioId, sede, fecha, hora, editandoId }) => {
        if (!servicioId || !sede || !fecha || !hora) {
          return of(sinConsulta<Medico>());
        }
        return consultarConEstado(
          this.medicosService.obtenerMedicosDisponibles(
            fecha,
            hora,
            Number(servicioId),
            sede,
            editandoId,
          ),
          (mensaje) => this.error.set(mensaje),
        );
      }),
    ),
    { initialValue: sinConsulta<Medico>() },
  );
  private readonly reservasRecientes = computed(() =>
    [...this.reservas()].sort(
      (a, b) =>
        new Date(b.fechaCreacion || b.fechaHora).getTime() -
        new Date(a.fechaCreacion || a.fechaHora).getTime(),
    ),
  );
  protected readonly reservasVisibles = computed(() => {
    const consulta = this.consulta();
    const recientes = this.reservasRecientes();

    return consulta
      ? recientes.filter((reserva) =>
          `${reserva.pacienteNombre} ${reserva.pacienteCorreo}`
            .toLocaleLowerCase('es-PE')
            .includes(consulta),
        )
      : recientes.slice(0, 10);
  });

  constructor() {
    merge(
      this.formulario.controls.servicioId.valueChanges,
      this.formulario.controls.sede.valueChanges,
      this.formulario.controls.fecha.valueChanges,
    )
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        if (!this.restaurando) {
          this.formulario.patchValue({ hora: '', medicoId: '' });
        }
      });

    this.cargarDatos();
  }

  protected citaLlegada(reserva: Reserva): boolean {
    return new Date(reserva.fechaHora) <= new Date();
  }

  protected horaCorta(hora: string): string {
    return hora.slice(0, 5);
  }

  protected elegirHora(hora: string): void {
    this.formulario.patchValue({ hora, medicoId: '' });
  }

  protected iniciarNueva(): void {
    this.editando.set(null);
    this.formulario.reset();
    this.error.set('');
    this.mensaje.set('');
  }

  protected iniciarEdicion(reserva: Reserva): void {
    if (new Date(reserva.fechaHora) <= new Date()) {
      this.error.set('Solo se pueden modificar citas futuras.');
      return;
    }

    this.editando.set(reserva);
    this.restaurando = true;
    this.formulario.setValue({
      pacienteId: '',
      servicioId: String(reserva.servicioId),
      sede:
        reserva.sede || this.medicos().find((medico) => medico.id === reserva.medicoId)?.sede || '',
      medicoId: String(reserva.medicoId || ''),
      fecha: reserva.fechaHora.slice(0, 10),
      hora: reserva.fechaHora.slice(11, 16),
      motivoConsulta: reserva.motivoConsulta || '',
    });
    this.restaurando = false;
    this.error.set('');
    this.mensaje.set('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected guardar(): void {
    this.error.set('');
    this.mensaje.set('');

    const valores = this.formulario.getRawValue();
    const editando = this.editando();
    const servicio = this.servicioSeleccionado();

    if (!editando && !valores.pacienteId) {
      this.error.set('Selecciona el paciente para la cita.');
      return;
    }

    if (
      !servicio ||
      !servicio.especialidad ||
      !this.sedes().includes(valores.sede) ||
      !valores.fecha ||
      !valores.hora
    ) {
      this.error.set('Completa servicio, sede, fecha y horario.');
      return;
    }

    if (
      !valores.medicoId ||
      !this.disponibilidad().items.some((medico) => String(medico.id) === valores.medicoId)
    ) {
      this.error.set('Elige un profesional disponible para el horario seleccionado.');
      return;
    }

    if (!valores.motivoConsulta.trim()) {
      this.error.set('Indica el motivo de la consulta.');
      return;
    }

    if (new Date(`${valores.fecha}T${valores.hora}`) <= new Date()) {
      this.error.set('La fecha y hora deben ser futuras.');
      return;
    }

    const datos: ReservaRequest = {
      servicioId: Number(valores.servicioId),
      medicoId: Number(valores.medicoId),
      sede: valores.sede,
      fechaHora: `${valores.fecha}T${valores.hora}`,
      motivoConsulta: valores.motivoConsulta.trim(),
    };

    this.guardando.set(true);

    const peticion = editando
      ? this.reservasService.actualizarReservaAdmin(editando.id, datos)
      : this.reservasService.crearReservaAdmin(Number(valores.pacienteId), datos);

    peticion.pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => {
        this.mensaje.set(
          editando ? 'Cita modificada correctamente.' : 'Cita agendada correctamente.',
        );
        this.iniciarNueva();
        this.cargarDatos();
      },
      error: (err: Error) => this.error.set(err.message),
    });
  }

  protected cancelarCita(reserva: Reserva): void {
    if (
      !window.confirm(
        `¿Cancelar la cita de ${reserva.pacienteNombre}? Se conservará en el historial como cancelada.`,
      )
    ) {
      return;
    }

    this.error.set('');
    this.mensaje.set('');

    this.reservasService.cancelarReservaAdmin(reserva.id).subscribe({
      next: () => {
        this.mensaje.set('Cita cancelada. Se conserva en el historial.');
        this.cargarDatos();
      },
      error: (err: Error) => this.error.set(err.message),
    });
  }

  protected marcarNoAsistio(reserva: Reserva): void {
    if (!window.confirm(`¿Marcar que ${reserva.pacienteNombre} no asistió a su cita?`)) {
      return;
    }

    this.error.set('');
    this.mensaje.set('');

    this.reservasService.marcarNoAsistio(reserva.id).subscribe({
      next: () => {
        this.mensaje.set('Cita marcada como No asistió.');
        this.cargarDatos();
      },
      error: (err: Error) => this.error.set(err.message),
    });
  }

  private cargarDatos(): void {
    forkJoin({
      reservas: this.reservasService.obtenerTodasReservas(),
      usuarios: this.usuariosService.obtenerUsuarios(),
      servicios: this.serviciosService.obtenerServicios(),
      medicos: this.medicosService.obtenerMedicos(),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ reservas, usuarios, servicios, medicos }) => {
          this.reservas.set(reservas);
          this.usuarios.set(usuarios.filter((usuario) => usuario.rol === 'PACIENTE'));
          this.servicios.set(
            servicios.filter((servicio) => servicio.activo && servicio.especialidad),
          );
          this.medicos.set(medicos);
        },
        error: (err: Error) => this.error.set(err.message),
      });
  }
}
