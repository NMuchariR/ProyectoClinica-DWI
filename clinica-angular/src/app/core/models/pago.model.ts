import { EstadoReserva } from './reserva.model';

export type EstadoPago = 'PENDIENTE' | 'PAGADO' | 'ANULADO';
export type MetodoPago = 'TARJETA' | 'YAPE' | 'EFECTIVO';

export interface Pago {
  id: number;
  reservaId: number;
  codigoComprobante: string;
  pacienteNombre: string;
  pacienteCorreo: string;
  servicioNombre: string;
  medicoNombre: string;
  sede: string | null;
  fechaHoraCita: string;
  estadoCita: EstadoReserva;
  monto: number;
  metodo: MetodoPago | null;
  estado: EstadoPago;
  fechaPago: string | null;
}

const ETIQUETAS_METODO: Record<MetodoPago, string> = {
  TARJETA: 'Tarjeta',
  YAPE: 'Yape',
  EFECTIVO: 'Efectivo',
};

export function etiquetaMetodo(metodo: MetodoPago | null): string {
  return metodo ? ETIQUETAS_METODO[metodo] : '—';
}

export function puedePagar(pago: Pago): boolean {
  return pago.estado !== 'PAGADO' && pago.estadoCita !== 'CANCELADA';
}
