import { Rol } from './auth.model';

export interface Usuario {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  rol: Rol;
}

export interface UsuarioRequest {
  nombre: string;
  apellido: string;
  rol: Rol;
}
