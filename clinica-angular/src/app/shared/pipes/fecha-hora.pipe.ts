import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'fechaHora' })
export class FechaHoraPipe implements PipeTransform {
  transform(fecha: string, estilo: 'medium' | 'full' = 'medium'): string {
    return new Date(fecha).toLocaleString('es-PE', {
      dateStyle: estilo,
      timeStyle: 'short',
    });
  }
}
