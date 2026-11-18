import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { SesionService } from '../../../core/services/sesion.service';
import { REGEX_CORREO, textoObligatorio } from '../../../shared/utils/validadores';

interface ErroresLogin {
  correo?: string;
  password?: string;
}

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
})
export class Login {
  protected readonly formulario = inject(NonNullableFormBuilder).group({
    correo: ['', [textoObligatorio, Validators.pattern(REGEX_CORREO)]],
    password: ['', Validators.required],
  });
  protected readonly errores = signal<ErroresLogin>({});
  private readonly auth = inject(AuthService);
  private readonly sesion = inject(SesionService);
  protected readonly error = signal(
    this.sesion.consumirSesionVencida() ? 'Tu sesión expiró. Inicia sesión nuevamente' : '',
  );
  private readonly router = inject(Router);

  protected iniciarSesion(): void {
    this.error.set('');

    if (!this.validar()) {
      return;
    }

    const { correo, password } = this.formulario.getRawValue();
    const correoLimpio = correo.trim();

    this.auth.login(correoLimpio, password).subscribe({
      next: (datos) => {
        this.sesion.guardar(datos, correoLimpio);
        this.router.navigateByUrl(datos.rol === 'ADMINISTRADOR' ? '/admin' : '/paciente');
      },
      error: (err: Error) => this.error.set(err.message),
    });
  }

  private validar(): boolean {
    const { correo, password } = this.formulario.controls;
    const nuevos: ErroresLogin = {};

    if (correo.hasError('obligatorio')) {
      nuevos.correo = 'El correo es obligatorio';
    } else if (correo.hasError('pattern')) {
      nuevos.correo = 'Ingresa un correo válido';
    }

    if (password.hasError('required')) {
      nuevos.password = 'La contraseña es obligatoria';
    }

    this.errores.set(nuevos);
    return Object.keys(nuevos).length === 0;
  }
}
