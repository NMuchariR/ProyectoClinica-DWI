import { Component, effect, HostListener, signal } from '@angular/core';

interface Preferencias {
  modoNoche: boolean;
  altoContraste: boolean;
}

const PREFERENCIAS_INICIALES: Preferencias = {
  modoNoche: false,
  altoContraste: false,
};

function leerPreferencias(): Preferencias {
  try {
    const guardadas = JSON.parse(localStorage.getItem('preferenciasVisuales') || '{}');
    const altoContraste = guardadas.altoContraste === true;
    return {
      modoNoche: !altoContraste && guardadas.modoNoche === true,
      altoContraste,
    };
  } catch {
    return PREFERENCIAS_INICIALES;
  }
}

@Component({
  selector: 'app-preferencias-visuales',
  templateUrl: './preferencias-visuales.html',
})
export class PreferenciasVisuales {
  protected readonly abierto = signal(false);
  protected readonly preferencias = signal<Preferencias>(leerPreferencias());

  constructor() {
    effect(() => {
      const actuales = this.preferencias();
      const raiz = document.documentElement;
      raiz.dataset['modoNoche'] = String(actuales.modoNoche);
      raiz.dataset['altoContraste'] = String(actuales.altoContraste);
      localStorage.setItem('preferenciasVisuales', JSON.stringify(actuales));
    });
  }

  @HostListener('window:keydown.escape')
  alPulsarEscape(): void {
    this.abierto.set(false);
  }

  protected alternarPanel(): void {
    this.abierto.update((estado) => !estado);
  }

  protected cerrarPanel(): void {
    this.abierto.set(false);
  }

  protected cambiarPreferencia(nombre: keyof Preferencias): void {
    this.preferencias.update((actuales) => ({
      modoNoche: false,
      altoContraste: false,
      [nombre]: !actuales[nombre],
    }));
  }
}
