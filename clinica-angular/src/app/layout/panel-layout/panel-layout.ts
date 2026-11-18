import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SesionService } from '../../core/services/sesion.service';
import { Nav } from '../../shared/components/nav/nav';

@Component({
  selector: 'app-panel-layout',
  imports: [Nav, RouterOutlet],
  templateUrl: './panel-layout.html',
})
export class PanelLayout {
  protected readonly sesion = inject(SesionService).obtener();
}
