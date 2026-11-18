import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Usuario, UsuarioRequest } from '../models/usuario.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class UsuariosService {
  private readonly api = inject(ApiService);

  obtenerUsuarios(): Observable<Usuario[]> {
    return this.api.get<Usuario[]>('/api/admin/usuarios', {
      error: 'No se pudo obtener la lista de usuarios',
    });
  }

  actualizarUsuario(id: number, datos: UsuarioRequest): Observable<Usuario> {
    return this.api.put<Usuario>(`/api/admin/usuarios/${id}`, datos, {
      error: 'No se pudo actualizar el usuario',
      leerError: true,
    });
  }

  eliminarUsuario(id: number): Observable<void> {
    return this.api.eliminar(`/api/admin/usuarios/${id}`, {
      error: 'No se pudo eliminar el usuario',
      leerError: true,
    });
  }
}
