export type EstadoReserva = 'PENDIENTE' | 'ATENDIDA' | 'CANCELADA' | 'NO_ASISTIO';

export interface Reserva {
  id: number;
  pacienteNombre: string;
  pacienteCorreo: string;
  servicioId: number;
  servicioNombre: string;
  servicioPrecio: number;
  medicoId: number | null;
  medicoNombre: string | null;
  medicoEspecialidad: string | null;
  sede: string | null;
  fechaHora: string;
  fechaCreacion: string;
  motivoConsulta: string | null;
  estado: EstadoReserva;
}

export interface ReservaRequest {
  servicioId: number;
  medicoId: number;
  sede: string;
  fechaHora: string;
  motivoConsulta: string;
}
