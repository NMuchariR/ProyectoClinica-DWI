import { TestBed } from '@angular/core/testing';
import { provideRouter, UrlTree } from '@angular/router';
import { Rol } from '../models/auth.model';
import { SesionService } from '../services/sesion.service';
import { rolGuard } from './rol.guard';

describe('rolGuard', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  function iniciarSesion(rol: Rol): void {
    TestBed.inject(SesionService).guardar(
      { token: 'token', nombre: 'Ana', apellido: 'Paz', rol },
      'ana@correo.com',
    );
  }

  function ejecutar(rolPermitido: Rol) {
    return TestBed.runInInjectionContext(() => rolGuard(rolPermitido)({} as never, {} as never));
  }

  it('permite el acceso con el rol correcto', () => {
    iniciarSesion('ADMINISTRADOR');
    expect(ejecutar('ADMINISTRADOR')).toBe(true);
  });

  it('lleva al paciente a su panel si intenta entrar al de administrador', () => {
    iniciarSesion('PACIENTE');
    expect((ejecutar('ADMINISTRADOR') as UrlTree).toString()).toBe('/paciente');
  });

  it('lleva al administrador a su panel si intenta entrar al del paciente', () => {
    iniciarSesion('ADMINISTRADOR');
    expect((ejecutar('PACIENTE') as UrlTree).toString()).toBe('/admin');
  });

  it('sin sesión lleva al login', () => {
    expect((ejecutar('PACIENTE') as UrlTree).toString()).toBe('/login');
  });
});
