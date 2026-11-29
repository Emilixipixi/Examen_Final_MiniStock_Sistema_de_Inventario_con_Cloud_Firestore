// Estructura de un documento de la colección "productos"
export interface Proveedor {
  nombre: string;
  ciudad: string;
}

export interface Producto {
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
  proveedor?: Proveedor;
}

// Producto leído desde Firestore (incluye el id del documento)
export interface ProductoConId extends Producto {
  id: string;
}
