import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Restaurante } from '../models/restaurante';
import { environment } from '../../../environments/environment';

@Service()
export class RestauranteService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/restaurantes`;

  // Obtener todos los restaurantes con sus mesas
  getRestaurantes(): Observable<Restaurante[]> {
    return this.http.get<Restaurante[]>(this.apiUrl);
  }

  // Obtener un restaurante por ID
  getRestauranteById(id: number): Observable<Restaurante> {
    return this.http.get<Restaurante>(`${this.apiUrl}/${id}`);
  }
}