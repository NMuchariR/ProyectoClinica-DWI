export interface Conteo {
  etiqueta: string;
  total: number;
}

export interface Reporte {
  totalReservas: number;
  porServicio: Conteo[];
  porEstado: Conteo[];
  citasHoy: number;
  pendientesPorAtender: number;
  atencionesRegistradas: number;
  recaudado: number;
  porCobrar: number;
}
