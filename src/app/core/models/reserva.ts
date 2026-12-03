import { Usuario } from './usuario';
import { Mesa } from './mesa';

export interface Reserva {
  idReserva?: number;
  usuario: Usuario;
  mesa: Mesa;
  fechaReserva: string; 
  cantidadPersonas: number;
  estado: boolean; 
}