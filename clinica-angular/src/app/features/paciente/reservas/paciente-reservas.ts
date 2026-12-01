import {
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { distinctUntilChanged, finalize, map, merge, of, startWith, switchMap, tap } from 'rxjs';
import { Medico } from '../../../core/models/medico.model';
import { Reserva } from '../../../core/models/reserva.model';
import { Servicio } from '../../../core/models/servicio.model';
import { MedicosService } from '../../../core/services/medicos.service';
import { ReservasService } from '../../../core/services/reservas.service';
import { ServiciosService } from '../../../core/services/servicios.service';
import { SesionService } from '../../../core/services/sesion.service';
import { FechaHoraPipe } from '../../../shared/pipes/fecha-hora.pipe';
import { EstadoReservaBadge } from '../../../shared/components/estado-reserva/estado-reserva';
import { fechaLocalISO } from '../../../shared/utils/fechas';
import { consultarConEstado, sinConsulta } from '../../../shared/utils/consulta';
import { textoObligatorio } from '../../../shared/utils/validadores';

type Paso = 'seleccion' | 'revision' | 'confirmada';

interface ErroresReserva {
  servicioId?: string;
  sede?: string;
  fechaHora?: string;
  medicoId?: string;
  motivoConsulta?: string;
}

@Component({
  selector: 'app-paciente-reservas',
  imports: [ReactiveFormsModule, FechaHoraPipe, EstadoReservaBadge],
  templateUrl: './paciente-reservas.html',
})
export class PacienteReservas {
  protected readonly servicios = signal<Servicio[]>([]);
  protected readonly sedes = signal<string[]>([]);
  protected readonly reservas = signal<Reserva[]>([]);
  protected readonly errores = signal<ErroresReserva>({});
  protected readonly error = signal('');
  protected readonly mensaje = signal('');
  protected readonly paso = signal<Paso>('seleccion');
  protected readonly reservaConfirmada = signal<Reserva | null>(null);
  protected readonly guardando = signal(false);
  protected readonly fechaMinima = fechaLocalISO();
  protected readonly formulario = inject(NonNullableFormBuilder).group({
    servicioId: ['', Validators.required],
    sede: [''],
    fecha: [''],
    hora: [''],
    medicoId: [''],
    motivoConsulta: ['', textoObligatorio],
  });
  protected readonly servicioSeleccionado = computed(() =>
    this.servicios().find((servicio) => String(servicio.id) === this.valores().servicioId),
  );
  protected readonly medicoSeleccionado = computed(() =>
    this.disponibilidad().items.find((medico) => String(medico.id) === this.valores().medicoId),
  );
  private readonly serviciosService = inject(ServiciosService);
  private readonly medicosService = inject(MedicosService);
  private readonly reservasService = inject(ReservasService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly sesion = inject(SesionService).obtener();
  protected readonly paciente = `${this.sesion?.nombre ?? ''} ${this.sesion?.apellido ?? ''}`;
  protected readonly correo = this.sesion?.correo ?? '';
  private readonly historial = viewChild<ElementRef<HTMLElement>>('historial');
  private readonly valores$ = this.formulario.valueChanges.pipe(
    startWith(null),
    map(() => this.formulario.getRawValue()),
  );
  protected readonly valores = toSignal(this.valores$, { requireSync: true });
  protected readonly horarios = toSignal(
    this.valores$.pipe(
      map(({ servicioId, sede, fecha }) => ({ servicioId, sede, fecha })),
      distinctUntilChanged(
        (a, b) => a.servicioId === b.servicioId && a.sede === b.sede && a.fecha === b.fecha,
      ),
      switchMap(({ servicioId, sede, fecha }) => {
        if (!servicioId || !sede || !fecha) {
          return of(sinConsulta<string>());
        }
        return consultarConEstado(
          this.medicosService.obtenerHorariosDisponibles(fecha, Number(servicioId), sede),
          (mensaje) => this.error.set(mensaje),
        );
      }),
    ),
    { initialValue: sinConsulta<string>() },
  );
  protected readonly disponibilidad = toSignal(
    this.valores$.pipe(
      map(({ servicioId, sede, fecha, hora }) => ({ servicioId, sede, fecha, hora })),
      distinctUntilChanged(
        (a, b) =>
          a.servicioId === b.servicioId &&
          a.sede === b.sede &&
          a.fecha === b.fecha &&
          a.hora === b.hora,
      ),
      switchMap(({ servicioId, sede, fecha, hora }) => {
        if (!servicioId || !sede || !fecha || !hora) {
          return of(sinConsulta<Medico>());
        }
        return consultarConEstado(
          this.medicosService.obtenerMedicosDisponibles(fecha, hora, Number(servicioId), sede),
          (mensaje) => this.error.set(mensaje),
        );
      }),
    ),
    { initialValue: sinConsulta<Medico>() },
  );

  constructor() {
    merge(
      this.formulario.controls.servicioId.valueChanges,
      this.formulario.controls.sede.valueChanges,
      this.formulario.controls.fecha.valueChanges,
    )
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.formulario.patchValue({ hora: '', medicoId: '' });
        this.errores.set({});
      });

    this.cargarInicial();
  }

  protected mostrarHora(hora: string): string {
    return hora.slice(0, 5);
  }

  protected elegirHora(hora: string): void {
    this.formulario.patchValue({ hora, medicoId: '' });
    this.errores.set({});
  }

  protected continuarARevision(): void {
    this.error.set('');

    if (this.validar()) {
      this.paso.set('revision');
    }
  }

  protected volverAEditar(): void {
    this.paso.set('seleccion');
  }

  protected confirmarReserva(): void {
    this.error.set('');
    this.guardando.set(true);

    const { servicioId, sede, fecha, hora, medicoId, motivoConsulta } =
      this.formulario.getRawValue();

    this.reservasService
      .crearReserva({
        servicioId: Number(servicioId),
        medicoId: Number(medicoId),
        sede,
        fechaHora: `${fecha}T${hora}`,
        motivoConsulta: motivoConsulta.trim(),
      })
      .pipe(finalize(() => this.guardando.set(false)))
      .subscribe({
        next: (reserva) => {
          this.reservaConfirmada.set(reserva);
          this.paso.set('confirmada');
          this.cargarReservas();
        },
        error: (err: Error) => this.error.set(err.message),
      });
  }

  protected nuevaReserva(): void {
    this.paso.set('seleccion');
    this.reservaConfirmada.set(null);
    this.formulario.reset();
    this.errores.set({});
    this.error.set('');
    this.mensaje.set('');
  }

  protected verHistorial(): void {
    this.historial()?.nativeElement.scrollIntoView({ behavior: 'smooth' });
  }

  protected citaPasada(reserva: Reserva): boolean {
    return new Date(reserva.fechaHora) < new Date();
  }

  protected cancelar(reserva: Reserva): void {
    if (!window.confirm(`¿Cancelar tu reserva de "${reserva.servicioNombre}"?`)) {
      return;
    }

    this.error.set('');
    this.mensaje.set('');

    this.reservasService.cancelarReserva(reserva.id).subscribe({
      next: () => {
        this.mensaje.set('Reserva cancelada correctamente');
        this.cargarReservas();
      },
      error: (err: Error) => this.error.set(err.message),
    });
  }

  private validar(): boolean {
    const { servicioId, sede, motivoConsulta } = this.formulario.controls;
    const { fecha, hora, medicoId } = this.formulario.getRawValue();
    const nuevos: ErroresReserva = {};

    if (servicioId.hasError('required')) {
      nuevos.servicioId = 'Debes elegir un servicio';
    }

    if (!this.sedes().includes(sede.value)) {
      nuevos.sede = 'Debes elegir una sede';
    }

    if (!fecha || !hora || !this.horarios().items.some((item) => this.mostrarHora(item) === hora)) {
      nuevos.fechaHora = 'Elige una fecha y uno de los horarios disponibles';
    }

    if (
      !medicoId ||
      !this.disponibilidad().items.some((medico) => String(medico.id) === medicoId)
    ) {
      nuevos.medicoId = 'Elige un médico disponible para este horario';
    }

    if (motivoConsulta.hasError('obligatorio')) {
      nuevos.motivoConsulta = 'Indica el motivo de la consulta';
    } else if (motivoConsulta.value.trim().length > 500) {
      nuevos.motivoConsulta = 'El motivo no puede pasar de 500 caracteres';
    }

    this.errores.set(nuevos);
    return Object.keys(nuevos).length === 0;
  }

  private cargarInicial(): void {
    this.serviciosService
      .obtenerServicios()
      .pipe(
        tap((servicios) =>
          this.servicios.set(
            servicios.filter((servicio) => servicio.activo && servicio.especialidad),
          ),
        ),
        switchMap(() => this.medicosService.obtenerMedicos()),
        tap((medicos) =>
          this.sedes.set(
            Array.from(
              new Set(
                medicos.map((medico) => medico.sede).filter((sede): sede is string => !!sede),
              ),
            ).sort(),
          ),
        ),
        switchMap(() => this.reservasService.obtenerMisReservas()),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (reservas) => this.reservas.set(reservas),
        error: (err: Error) => this.error.set(err.message),
      });
  }

  private cargarReservas(): void {
    this.reservasService
      .obtenerMisReservas()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (reservas) => this.reservas.set(reservas),
        error: (err: Error) => this.error.set(err.message),
      });
  }
}
