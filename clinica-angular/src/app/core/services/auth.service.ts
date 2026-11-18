import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthResponse, RegistroRequest } from '../models/auth.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);

  login(correo: string, password: string): Observable<AuthResponse> {
    return this.api.post<AuthResponse>(
      '/api/auth/login',
      { correo, password },
      { error: 'Correo o contraseña incorrectos', leerError: true },
    );
  }

  registrar(datos: RegistroRequest): Observable<AuthResponse> {
    return this.api.post<AuthResponse>('/api/auth/registro', datos, {
      error: 'No se pudo completar el registro',
      leerError: true,
    });
  }
}
