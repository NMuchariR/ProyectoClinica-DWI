import { TestBed } from '@angular/core/testing';
import { SesionService } from './sesion.service';

describe('SesionService', () => {
  let servicio: SesionService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    servicio = TestBed.inject(SesionService);
  });

  it('guarda y recupera la sesión', () => {
    servicio.guardar(
      { token: 'abc', nombre: 'Ana', apellido: 'Paz', rol: 'PACIENTE' },
      'ana@correo.com',
    );
    const sesion = servicio.obtener();
    expect(sesion?.correo).toBe('ana@correo.com');
    expect(sesion?.rol).toBe('PACIENTE');
  });

  it('al cerrar sesión borra los datos de sesión pero conserva las preferencias visuales', () => {
    servicio.guardar(
      { token: 'abc', nombre: 'Ana', apellido: 'Paz', rol: 'PACIENTE' },
      'ana@correo.com',
    );
    localStorage.setItem('preferenciasVisuales', '{"modoNoche":true,"altoContraste":false}');

    servicio.cerrar();

    expect(servicio.obtener()).toBeNull();
    expect(localStorage.getItem('preferenciasVisuales')).not.toBeNull();
  });

  it('detecta un token mal formado como vencido', () => {
    expect(servicio.tokenVencido('no-es-un-token')).toBe(true);
  });
});
