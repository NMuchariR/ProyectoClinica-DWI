import {
  Component,
  computed,
  DestroyRef,
  effect,
  HostListener,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { Rol } from '../../../core/models/auth.model';
import { NotificacionesService } from '../../../core/services/notificaciones.service';
import { SesionService } from '../../../core/services/sesion.service';

interface EnlaceMenu {
  ruta: string;
  texto: string;
  exacto: boolean;
  notificaciones?: boolean;
}

const ENLACES_ADMIN: EnlaceMenu[] = [
  { ruta: '/admin', texto: 'Panel', exacto: true },
  { ruta: '/admin/reservas', texto: 'Agenda de citas', exacto: false },
  { ruta: '/admin/historial', texto: 'Historial clínico', exacto: false },
  { ruta: '/admin/pagos', texto: 'Pagos', exacto: false },
  { ruta: '/admin/servicios', texto: 'Servicios', exacto: false },
  { ruta: '/admin/usuarios', texto: 'Usuarios', exacto: false },
  { ruta: '/admin/notificaciones', texto: 'Notificaciones', exacto: false, notificaciones: true },
];

const ENLACES_PACIENTE: EnlaceMenu[] = [
  { ruta: '/paciente', texto: 'Inicio', exacto: true },
  { ruta: '/paciente/reservas', texto: 'Mis reservas', exacto: false },
  { ruta: '/paciente/calendario', texto: 'Calendario', exacto: false },
  { ruta: '/paciente/pagos', texto: 'Mis pagos', exacto: false },
  { ruta: '/paciente/historial', texto: 'Mi historial', exacto: false },
  {
    ruta: '/paciente/notificaciones',
    texto: 'Notificaciones',
    exacto: false,
    notificaciones: true,
  },
];

const INTERVALO_CONTADOR_MS = 60000;

@Component({
  selector: 'app-nav',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './nav.html',
})
export class Nav {
  readonly nombre = input.required<string>();
  readonly rol = input.required<Rol>();
  protected readonly menuAbierto = signal(false);
  protected readonly enlaces = computed(() =>
    this.rol() === 'ADMINISTRADOR' ? ENLACES_ADMIN : ENLACES_PACIENTE,
  );
  protected readonly rutaInicio = computed(() =>
    this.rol() === 'ADMINISTRADOR' ? '/admin' : '/paciente',
  );
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);
  private readonly notificaciones = inject(NotificacionesService);
  protected readonly noLeidas = this.notificaciones.noLeidas;

  constructor() {
    effect(() => {
      document.body.style.overflow = this.menuAbierto() ? 'hidden' : '';
    });

    this.notificaciones.actualizarContador();
    this.router.events
      .pipe(
        filter((evento) => evento instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.notificaciones.actualizarContador());

    const temporizador = setInterval(
      () => this.notificaciones.actualizarContador(),
      INTERVALO_CONTADOR_MS,
    );

    inject(DestroyRef).onDestroy(() => {
      document.body.style.overflow = '';
      clearInterval(temporizador);
    });
  }

  @HostListener('window:keydown.escape')
  alPulsarEscape(): void {
    this.cerrarMenu();
  }

  protected alternarMenu(): void {
    this.menuAbierto.update((abierto) => !abierto);
  }

  protected cerrarMenu(): void {
    this.menuAbierto.set(false);
  }

  protected salir(): void {
    this.sesion.cerrar();
    this.router.navigateByUrl('/login');
  }
}
