import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PreferenciasVisuales } from './shared/components/preferencias-visuales/preferencias-visuales';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, PreferenciasVisuales],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
