import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Servicio, ServicioRequest } from '../../../core/models/servicio.model';
import { ServiciosService } from '../../../core/services/servicios.service';
import { mayorACero, numeroEntero, textoObligatorio } from '../../../shared/utils/validadores';

interface ErroresServicio {
  nombre?: string;
  precio?: string;
  especialidad?: string;
  duracionMinutos?: string;
  descripcion?: string;
}

@Component({
  selector: 'app-admin-servicios',
  imports: [ReactiveFormsModule],
  templateUrl: './admin-servicios.html',
})
export class AdminServicios {
  protected readonly servicios = signal<Servicio[]>([]);
  protected readonly editandoId = signal<number | null>(null);
  protected readonly errores = signal<ErroresServicio>({});
  protected readonly error = signal('');
  protected readonly mensaje = signal('');
  protected readonly formulario = inject(NonNullableFormBuilder).group({
    nombre: ['', [textoObligatorio, Validators.maxLength(100)]],
    precio: [null as number | null, [Validators.required, mayorACero]],
    especialidad: ['', [textoObligatorio, Validators.maxLength(100)]],
    duracionMinutos: [null as number | null, [Validators.required, mayorACero, numeroEntero]],
    activo: [true],
    descripcion: ['', Validators.maxLength(500)],
  });
  private readonly serviciosService = inject(ServiciosService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.cargar();
  }

  protected guardar(): void {
    this.error.set('');
    this.mensaje.set('');

    if (!this.validar()) {
      return;
    }

    const { nombre, especialidad, descripcion, precio, duracionMinutos, activo } =
      this.formulario.getRawValue();

    const datos: ServicioRequest = {
      nombre: nombre.trim(),
      especialidad: especialidad.trim(),
      descripcion: descripcion.trim(),
      precio: Number(precio),
      duracionMinutos: Number(duracionMinutos),
      activo,
    };

    const id = this.editandoId();
    const peticion = id
      ? this.serviciosService.actualizarServicio(id, datos)
      : this.serviciosService.crearServicio(datos);

    peticion.subscribe({
      next: () => {
        this.mensaje.set(
          id ? 'Servicio actualizado correctamente' : 'Servicio creado correctamente',
        );
        this.cancelarEdicion();
        this.cargar();
      },
      error: (err: Error) => this.error.set(err.message),
    });
  }

  protected empezarEdicion(servicio: Servicio): void {
    this.editandoId.set(servicio.id);
    this.formulario.setValue({
      nombre: servicio.nombre,
      precio: servicio.precio,
      especialidad: servicio.especialidad ?? '',
      duracionMinutos: servicio.duracionMinutos,
      activo: servicio.activo,
      descripcion: servicio.descripcion ?? '',
    });
    this.errores.set({});
    this.error.set('');
    this.mensaje.set('');
  }

  protected cancelarEdicion(): void {
    this.editandoId.set(null);
    this.formulario.reset();
    this.errores.set({});
  }

  protected eliminar(servicio: Servicio): void {
    if (!window.confirm(`¿Eliminar el servicio "${servicio.nombre}"?`)) {
      return;
    }

    this.error.set('');
    this.mensaje.set('');

    this.serviciosService.eliminarServicio(servicio.id).subscribe({
      next: () => {
        this.mensaje.set('Servicio eliminado correctamente');
        this.cargar();
      },
      error: (err: Error) => this.error.set(err.message),
    });
  }

  private validar(): boolean {
    const { nombre, precio, especialidad, duracionMinutos, descripcion } = this.formulario.controls;
    const nuevos: ErroresServicio = {};

    if (nombre.hasError('obligatorio')) {
      nuevos.nombre = 'El nombre es obligatorio';
    } else if (nombre.hasError('maxlength')) {
      nuevos.nombre = 'El nombre no puede pasar de 100 caracteres';
    }

    if (descripcion.hasError('maxlength')) {
      nuevos.descripcion = 'La descripción no puede pasar de 500 caracteres';
    }

    if (especialidad.hasError('obligatorio')) {
      nuevos.especialidad = 'La especialidad es obligatoria';
    } else if (especialidad.hasError('maxlength')) {
      nuevos.especialidad = 'La especialidad no puede pasar de 100 caracteres';
    }

    if (precio.invalid) {
      nuevos.precio = 'El precio debe ser mayor a 0';
    }

    if (duracionMinutos.invalid) {
      nuevos.duracionMinutos = 'La duración debe ser un número entero mayor a 0';
    }

    this.errores.set(nuevos);
    return Object.keys(nuevos).length === 0;
  }

  private cargar(): void {
    this.serviciosService
      .obtenerServicios()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (servicios) => this.servicios.set(servicios),
        error: (err: Error) => this.error.set(err.message),
      });
  }
}
