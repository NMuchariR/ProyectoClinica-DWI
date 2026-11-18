export interface Servicio {
  id: number;
  nombre: string;
  especialidad: string | null;
  descripcion: string | null;
  precio: number;
  duracionMinutos: number;
  activo: boolean;
}

export interface ServicioRequest {
  nombre: string;
  especialidad: string;
  descripcion: string;
  precio: number;
  duracionMinutos: number;
  activo: boolean;
}
