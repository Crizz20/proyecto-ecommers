// Tipos compartidos del proyecto

export interface Producto {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: number | string;
  imagen: string | null;
  stock: number;
  categoria_id?: number;
  categoria_nombre?: string;
  sku?: string;
  variantes?: string;
}

export interface Categoria {
  id: number;
  nombre: string;
}

export interface Carrito {
  id: number;
  usuario_id: number;
}

export interface CarritoItem {
  id: number;
  carrito_id: number;
  producto_id: number;
  cantidad: number;
}

export interface LoginBody {
  correo: string;
  contrasena: string;
}

export interface RegisterBody {
  nombre: string;
  correo: string;
  contrasena: string;
}

export interface AuthUser {
  id: number;
  nombre: string;
  email: string | null;
  telefono?: string;
  direccion?: string;
}
