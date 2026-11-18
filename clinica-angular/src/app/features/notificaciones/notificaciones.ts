import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Notificacion } from '../../core/models/notificacion.model';
import { Usuario } from '../../core/models/usuario.model';
import { NotificacionesService } from '../../core/services/notificaciones.service';
import { SesionService } from '../../core/services/sesion.service';
import { UsuariosService } from '../../core/services/usuarios.service';
import { FechaHoraPipe } from '../../shared/pipes/fecha-hora.pipe';

type CampoAviso = 'titulo' | 'mensaje';

@Component({
  selector: 'app-notificaciones',
  imports: [ReactiveFormsModule, FechaHoraPipe],
  templateUrl: './notificaciones.html',
})
export class Notificaciones {
  protected readonly esAdmin = inject(SesionService).obtener()?.rol === 'ADMINISTRADOR';
  protected readonly notificaciones = signal<Notificacion[]>([]);
  protected readonly pacientes = signal<Usuario[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal('');
  protected readonly mensaje = signal('');
  protected readonly errorAviso = signal('');
  protected readonly enviando = signal(false);
  protected readonly intentoEnvio = signal(false);
  protected readonly hayNoLeidas = computed(() => this.notificaciones().some((n) => !n.leida));
  protected readonly formulario = inject(NonNullableFormBuilder).group({
    destinatario: [''],
    titulo: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(120)]],
    mensaje: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(500)]],
  });
  private readonly notificacionesService = inject(NotificacionesService);
  private readonly usuariosService = inject(UsuariosService);

  constructor() {
    this.notificacionesService
      .obtenerMias()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (lista) => {
          this.notificaciones.set(lista);
          this.cargando.set(false);
        },
        error: (err: Error) => {
          this.error.set(err.message);
          this.cargando.set(false);
        },
      });

    if (this.esAdmin) {
      this.usuariosService
        .obtenerUsuarios()
        .pipe(takeUntilDestroyed())
        .subscribe({
          next: (lista) =>
            this.pacientes.set(lista.filter((usuario) => usuario.rol === 'PACIENTE')),
          error: (err: Error) => this.errorAviso.set(err.message),
        });
    }
  }

  protected marcarLeida(notificacion: Notificacion): void {
    this.notificacionesService.marcarLeida(notificacion.id).subscribe({
      next: (actualizada) => {
        this.notificaciones.update((lista) =>
          lista.map((item) => (item.id === actualizada.id ? actualizada : item)),
        );
        this.notificacionesService.actualizarContador();
      },
      error: (err: Error) => this.error.set(err.message),
    });
  }

  protected marcarTodas(): void {
    this.notificacionesService.marcarTodasLeidas().subscribe({
      next: () => {
        this.notificaciones.update((lista) => lista.map((item) => ({ ...item, leida: true })));
        this.notificacionesService.actualizarContador();
      },
      error: (err: Error) => this.error.set(err.message),
    });
  }

  protected mensajeError(campo: CampoAviso): string {
    const control = this.formulario.controls[campo];
    if (!control.errors || !(control.touched || this.intentoEnvio())) {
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

  protected enviarAviso(): void {
    this.intentoEnvio.set(true);
    this.errorAviso.set('');
    this.mensaje.set('');

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    if (this.enviando()) {
      return;
    }

    const { destinatario, titulo, mensaje } = this.formulario.getRawValue();
    this.enviando.set(true);

    this.notificacionesService
      .enviarAviso({
        destinatarioId: destinatario ? Number(destinatario) : null,
        titulo,
        mensaje,
      })
      .subscribe({
        next: ({ enviados }) => {
          this.mensaje.set(
            `Aviso enviado a ${enviados} ${enviados === 1 ? 'paciente' : 'pacientes'}`,
          );
          this.formulario.reset({ destinatario: '', titulo: '', mensaje: '' });
          this.intentoEnvio.set(false);
          this.enviando.set(false);
        },
        error: (err: Error) => {
          this.errorAviso.set(err.message);
          this.enviando.set(false);
        },
      });
  }
}
