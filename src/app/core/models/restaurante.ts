import { Mesa } from './mesa';

export interface Restaurante {
  idRestaurante?: number;
  nombre?: string;
  direccion?: string;
  telefono?: string;
  estado?: boolean;
  mesas?: Mesa[];
}