import { catchError, map, Observable, of, startWith } from 'rxjs';

export interface Consulta<T> {
  items: T[];
  buscando: boolean;
}

export function sinConsulta<T>(): Consulta<T> {
  return { items: [], buscando: false };
}

export function consultarConEstado<T>(
  consulta: Observable<T[]>,
  alFallar: (mensaje: string) => void,
): Observable<Consulta<T>> {
  return consulta.pipe(
    map((items): Consulta<T> => ({ items, buscando: false })),
    startWith<Consulta<T>>({ items: [], buscando: true }),
    catchError((err: Error) => {
      alFallar(err.message);
      return of(sinConsulta<T>());
    }),
  );
}
