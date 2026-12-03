import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Mesa } from '../models/mesa';
import { environment } from '../../../environments/environment';

@Service()
export class MesaService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/mesas`;

  // Obtener todas las mesas (Rol: CLIENTE o ADMIN)
  getMesas(): Observable<Mesa[]> {
    return this.http.get<Mesa[]>(this.apiUrl);
  }

  // Obtener mesas por el ID del restaurante (Rol: CLIENTE o ADMIN)
  getMesasPorRestaurante(idRestaurante: number): Observable<Mesa[]> {
    return this.http.get<Mesa[]>(`${this.apiUrl}/restaurante/${idRestaurante}`);
  }

  // Crear una nueva mesa (Rol: ADMIN)
  crearMesa(mesa: Mesa): Observable<Mesa> {
    return this.http.post<Mesa>(this.apiUrl, mesa);
  }

  // Actualizar una mesa existente (Rol: ADMIN)
  actualizarMesa(idMesa: number, mesa: Mesa): Observable<Mesa> {
    return this.http.put<Mesa>(`${this.apiUrl}/${idMesa}`, mesa);
  }

  // Eliminar una mesa (Rol: ADMIN)
  eliminarMesa(idMesa: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${idMesa}`);
  }
}