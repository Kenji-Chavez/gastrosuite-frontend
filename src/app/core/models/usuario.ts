import { Restaurante } from './restaurante';

export interface Usuario {
  idUsuario?: number;
  username: string;
  activo: boolean;
  password?: string;
  roles?: any[];
  restaurante?: Restaurante;
}