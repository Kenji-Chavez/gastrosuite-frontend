import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Reserva } from '../models/reserva';
import { environment } from '../../../environments/environment';

@Service()
export class ReservaService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/reservas`;

  // Obtener reservas (Cliente ve las suyas, Admin ve las de su restaurante)
  getMisReservas(): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(this.apiUrl);
  }

  // Crear una nueva reserva (Rol: CLIENTE o ADMIN)
  crearReserva(reserva: Reserva): Observable<Reserva> {
    return this.http.post<Reserva>(this.apiUrl, reserva);
  }

  // Confirmar reserva (Rol: ADMIN - Endpoint PUT /api/reservas/{id}/confirmar)
  confirmarReserva(idReserva: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${idReserva}/confirmar`, {});
  }

  // Cancelar reserva (Rol: ADMIN - Endpoint PUT /api/reservas/{id}/cancelar)
  cancelarReserva(idReserva: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${idReserva}/cancelar`, {});
  }
}