import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import {
  contrasenasCoinciden,
  REGEX_CORREO,
  textoObligatorio,
} from '../../../shared/utils/validadores';

interface ErroresRegistro {
  nombre?: string;
  apellido?: string;
  correo?: string;
  password?: string;
  confirmar?: string;
}

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
})
export class Register {
  protected readonly formulario = inject(NonNullableFormBuilder).group(
    {
      nombre: ['', textoObligatorio],
      apellido: ['', textoObligatorio],
      correo: ['', [textoObligatorio, Validators.pattern(REGEX_CORREO)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmar: ['', Validators.required],
    },
    { validators: contrasenasCoinciden },
  );
  protected readonly errores = signal<ErroresRegistro>({});
  protected readonly error = signal('');
  protected readonly exito = signal('');
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected registrar(): void {
    this.error.set('');
    this.exito.set('');

    if (!this.validar()) {
      return;
    }

    const { nombre, apellido, correo, password } = this.formulario.getRawValue();

    this.auth
      .registrar({
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        correo: correo.trim(),
        password,
      })
      .subscribe({
        next: () => {
          this.exito.set('Cuenta creada correctamente. Redirigiendo al login...');
          setTimeout(() => this.router.navigateByUrl('/login'), 1500);
        },
        error: (err: Error) => this.error.set(err.message),
      });
  }

  private validar(): boolean {
    const { nombre, apellido, correo, password, confirmar } = this.formulario.controls;
    const nuevos: ErroresRegistro = {};

    if (nombre.hasError('obligatorio')) {
      nuevos.nombre = 'El nombre es obligatorio';
    }

    if (apellido.hasError('obligatorio')) {
      nuevos.apellido = 'El apellido es obligatorio';
    }

    if (correo.hasError('obligatorio')) {
      nuevos.correo = 'El correo es obligatorio';
    } else if (correo.hasError('pattern')) {
      nuevos.correo = 'Ingresa un correo válido';
    }

    if (password.hasError('required')) {
      nuevos.password = 'La contraseña es obligatoria';
    } else if (password.hasError('minlength')) {
      nuevos.password = 'La contraseña debe tener al menos 6 caracteres';
    }

    if (confirmar.hasError('required')) {
      nuevos.confirmar = 'Confirma tu contraseña';
    } else if (this.formulario.hasError('noCoinciden')) {
      nuevos.confirmar = 'Las contraseñas no coinciden';
    }

    this.errores.set(nuevos);
    return Object.keys(nuevos).length === 0;
  }
}
