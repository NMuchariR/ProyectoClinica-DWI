import { AbstractControl, ValidationErrors } from '@angular/forms';

export const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function textoObligatorio(control: AbstractControl): ValidationErrors | null {
  return String(control.value ?? '').trim() ? null : { obligatorio: true };
}

export function contrasenasCoinciden(grupo: AbstractControl): ValidationErrors | null {
  const password = grupo.get('password')?.value;
  const confirmar = grupo.get('confirmar')?.value;
  return password === confirmar ? null : { noCoinciden: true };
}

export function mayorACero(control: AbstractControl): ValidationErrors | null {
  const valor = control.value;
  return valor === null || valor === '' || Number(valor) > 0 ? null : { mayorACero: true };
}

export function numeroEntero(control: AbstractControl): ValidationErrors | null {
  const valor = control.value;
  return valor === null || valor === '' || Number.isInteger(Number(valor))
    ? null
    : { entero: true };
}
