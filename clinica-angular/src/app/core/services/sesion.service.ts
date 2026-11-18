import { Injectable } from '@angular/core';
import { AuthResponse, Rol, Sesion } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class SesionService {
  guardar(datos: AuthResponse, correo: string): void {
    localStorage.setItem('token', datos.token);
    localStorage.setItem('nombre', datos.nombre);
    localStorage.setItem('apellido', datos.apellido);
    localStorage.setItem('rol', datos.rol);
    localStorage.setItem('correo', correo);
  }

  obtener(): Sesion | null {
    const token = localStorage.getItem('token');
    if (!token) {
      return null;
    }
    return {
      token,
      nombre: localStorage.getItem('nombre') ?? '',
      apellido: localStorage.getItem('apellido') ?? '',
      rol: localStorage.getItem('rol') as Rol,
      correo: localStorage.getItem('correo') ?? '',
    };
  }

  cerrar(): void {
    ['token', 'nombre', 'apellido', 'rol', 'correo'].forEach((clave) =>
      localStorage.removeItem(clave),
    );
  }

  tokenVencido(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return payload.exp * 1000 < Date.now();
    } catch {
      return true;
    }
  }

  marcarSesionVencida(): void {
    sessionStorage.setItem('sesionVencida', '1');
  }

  consumirSesionVencida(): boolean {
    const vencida = sessionStorage.getItem('sesionVencida') !== null;
    sessionStorage.removeItem('sesionVencida');
    return vencida;
  }
}
