export type Rol = 'ADMINISTRADOR' | 'PACIENTE';

export interface LoginRequest {
  correo: string;
  password: string;
}

export interface RegistroRequest {
  nombre: string;
  apellido: string;
  correo: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  nombre: string;
  apellido: string;
  rol: Rol;
}

export interface Sesion {
  token: string;
  nombre: string;
  apellido: string;
  rol: Rol;
  correo: string;
}
