import { Service, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

@Service()
export class Auth {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/auth`;

  private getTokenStorage(): string | null {
    return typeof localStorage !== 'undefined' ? localStorage.getItem('token') : null;
  }

  private getUsernameStorage(): string {
    return typeof localStorage !== 'undefined' ? (localStorage.getItem('username') || 'Usuario') : 'Usuario';
  }

  private getIdRestauranteStorage(): string | null {
    return typeof localStorage !== 'undefined' ? localStorage.getItem('idRestaurante') : null;
  }

  private tokenSignal = signal<string | null>(this.getTokenStorage());
  private usernameSignal = signal<string>(this.getUsernameStorage());
  private idRestauranteSignal = signal<string | null>(this.getIdRestauranteStorage());
  private rolesSignal = signal<string[]>(this.leerRoles());

  estaAutenticado = computed(() => !!this.tokenSignal());
  username = computed(() => this.usernameSignal());
  idRestaurante = computed(() => this.idRestauranteSignal());
  esAdmin = computed(() =>
    this.estaAutenticado() && this.rolesSignal().includes('ROLE_ADMIN')
  );

  private leerRoles(): string[] {
    try {
      return typeof localStorage !== 'undefined' ? JSON.parse(localStorage.getItem('roles') || '[]') : [];
    } catch {
      return [];
    }
  }

  login(credentials: { username: string; password: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => {
        localStorage.setItem('token', response.token);
        localStorage.setItem('username', response.username);
        localStorage.setItem('roles', JSON.stringify(response.roles));

        if (response.idRestaurante) {
          localStorage.setItem('idRestaurante', response.idRestaurante.toString());
        } else {
          localStorage.removeItem('idRestaurante');
        }

        // Actualiza los signals directamente: el header reacciona solo
        this.tokenSignal.set(response.token);
        this.usernameSignal.set(response.username);
        this.rolesSignal.set(response.roles ?? []);
        this.idRestauranteSignal.set(response.idRestaurante?.toString() ?? null);
      })
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('roles');
    localStorage.removeItem('idRestaurante');

    this.tokenSignal.set(null);
    this.usernameSignal.set('Usuario');
    this.rolesSignal.set([]);
    this.idRestauranteSignal.set(null);
  }

  register(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/registro`, userData);
  }
}
