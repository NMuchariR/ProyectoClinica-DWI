export interface Notificacion {
  id: number;
  titulo: string;
  mensaje: string;
  leida: boolean;
  fechaCreacion: string;
}

export interface AvisoRequest {
  destinatarioId: number | null;
  titulo: string;
  mensaje: string;
}
