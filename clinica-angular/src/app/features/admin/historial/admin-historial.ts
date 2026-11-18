import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Atencion } from '../../../core/models/atencion.model';
import { AtencionesService } from '../../../core/services/atenciones.service';
import { FechaHoraPipe } from '../../../shared/pipes/fecha-hora.pipe';

@Component({
  selector: 'app-admin-historial',
  imports: [ReactiveFormsModule, RouterLink, FechaHoraPipe],
  templateUrl: './admin-historial.html',
})
export class AdminHistorial {
  protected readonly atenciones = signal<Atencion[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal('');
  protected readonly busqueda = new FormControl('', { nonNullable: true });
  private readonly atencionesService = inject(AtencionesService);
  private readonly textoBusqueda = toSignal(this.busqueda.valueChanges, { initialValue: '' });

  protected readonly visibles = computed(() => {
    const consulta = this.textoBusqueda().trim().toLocaleLowerCase('es-PE');
    const lista = this.atenciones();
    return consulta
      ? lista.filter((atencion) =>
          `${atencion.pacienteNombre} ${atencion.pacienteCorreo}`
            .toLocaleLowerCase('es-PE')
            .includes(consulta),
        )
      : lista;
  });

  constructor() {
    this.atencionesService
      .obtenerTodas()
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
}
