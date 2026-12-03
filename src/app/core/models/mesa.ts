import { Restaurante } from './restaurante';

export interface Mesa {
  idMesa?: number;
  numero: number;
  capacidad: number;
  estado: boolean; 
  restaurante?: Restaurante;
}