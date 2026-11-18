import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Rol } from '../../../core/models/auth.model';
import { Usuario } from '../../../core/models/usuario.model';
import { SesionService } from '../../../core/services/sesion.service';
import { UsuariosService } from '../../../core/services/usuarios.service';
import { textoObligatorio } from '../../../shared/utils/validadores';

interface ErroresUsuario {
  nombre?: string;
  apellido?: string;
}

@Component({
  selector: 'app-admin-usuarios',
  imports: [ReactiveFormsModule],
  templateUrl: './admin-usuarios.html',
})
export class AdminUsuarios {
  protected readonly correoActual = inject(SesionService).obtener()?.correo ?? '';
  protected readonly usuarios = signal<Usuario[]>([]);
  protected readonly editandoId = signal<number | null>(null);
  protected readonly errores = signal<ErroresUsuario>({});
  protected readonly error = signal('');
  protected readonly mensaje = signal('');
  protected readonly formulario = inject(NonNullableFormBuilder).group({
    nombre: ['', [textoObligatorio, Validators.maxLength(100)]],
    apellido: ['', [textoObligatorio, Validators.maxLength(100)]],
    rol: ['PACIENTE' as Rol],
  });
  private readonly usuariosService = inject(UsuariosService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.cargar();
  }

  protected empezarEdicion(usuario: Usuario): void {
    this.editandoId.set(usuario.id);
    this.formulario.setValue({
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      rol: usuario.rol,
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

  protected guardar(): void {
    this.error.set('');
    this.mensaje.set('');

    const id = this.editandoId();
    if (id === null || !this.validar()) {
      return;
    }

    const { nombre, apellido, rol } = this.formulario.getRawValue();

    this.usuariosService
      .actualizarUsuario(id, { nombre: nombre.trim(), apellido: apellido.trim(), rol })
      .subscribe({
        next: () => {
          this.mensaje.set('Usuario actualizado correctamente');
          this.cancelarEdicion();
          this.cargar();
        },
        error: (err: Error) => this.error.set(err.message),
      });
  }

  protected eliminar(usuario: Usuario): void {
    if (!window.confirm(`¿Eliminar a ${usuario.nombre} ${usuario.apellido}?`)) {
      return;
    }

    this.error.set('');
    this.mensaje.set('');

    this.usuariosService.eliminarUsuario(usuario.id).subscribe({
      next: () => {
        this.mensaje.set('Usuario eliminado correctamente');
        this.cargar();
      },
      error: (err: Error) => this.error.set(err.message),
    });
  }

  private validar(): boolean {
    const { nombre, apellido } = this.formulario.controls;
    const nuevos: ErroresUsuario = {};

    if (nombre.hasError('obligatorio')) {
      nuevos.nombre = 'El nombre es obligatorio';
    } else if (nombre.hasError('maxlength')) {
      nuevos.nombre = 'El nombre no puede pasar de 100 caracteres';
    }

    if (apellido.hasError('obligatorio')) {
      nuevos.apellido = 'El apellido es obligatorio';
    } else if (apellido.hasError('maxlength')) {
      nuevos.apellido = 'El apellido no puede pasar de 100 caracteres';
    }

    this.errores.set(nuevos);
    return Object.keys(nuevos).length === 0;
  }

  private cargar(): void {
    this.usuariosService
      .obtenerUsuarios()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (usuarios) => this.usuarios.set(usuarios),
        error: (err: Error) => this.error.set(err.message),
      });
  }
}
