import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Atencion } from '../../../core/models/atencion.model';
import { AtencionesService } from '../../../core/services/atenciones.service';
import { SesionService } from '../../../core/services/sesion.service';
import { FechaHoraPipe } from '../../../shared/pipes/fecha-hora.pipe';
import { imprimirPagina } from '../../../shared/utils/imprimir';

@Component({
  selector: 'app-paciente-historial',
  imports: [RouterLink, FechaHoraPipe],
  templateUrl: './paciente-historial.html',
})
export class PacienteHistorial {
  protected readonly paciente = inject(SesionService).obtener();
  protected readonly atenciones = signal<Atencion[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal('');
  protected readonly imprimiendoId = signal<number | null>(null);
  private readonly atencionesService = inject(AtencionesService);

  constructor() {
    this.atencionesService
      .obtenerMias()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (lista) => {
          this.atenciones.set(lista);
          this.cargando.set(false);
        },
        error: (err: Error) => {
          this.error.set(err.message);
          this.cargando.set(false);
        },
      });
  }

  protected imprimir(atencion: Atencion): void {
    this.imprimiendoId.set(atencion.id);
    imprimirPagina(() => this.imprimiendoId.set(null));
  }
}
