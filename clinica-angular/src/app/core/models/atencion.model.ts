export interface Atencion {
  id: number;
  reservaId: number;
  pacienteNombre: string;
  pacienteCorreo: string;
  servicioNombre: string;
  medicoNombre: string;
  medicoEspecialidad: string | null;
  sede: string | null;
  fechaHoraCita: string;
  diagnostico: string;
  tratamiento: string;
  receta: string | null;
  observaciones: string | null;
  fechaRegistro: string;
}

export interface AtencionRequest {
  diagnostico: string;
  tratamiento: string;
  receta: string;
  observaciones: string;
}
