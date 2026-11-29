// Acceso a la colección "productos" en Cloud Firestore.
// Todas las actividades usan esta única colección.
import { addDoc, collection } from "firebase/firestore";
import { db } from "../firebase";
import type { Producto } from "../types";

export const COLECCION_PRODUCTOS = "productos";
export const productosRef = collection(db, COLECCION_PRODUCTOS);

// Valida un producto antes de guardarlo. Devuelve la lista de errores (vacía si es válido).
export function validarProducto(p: Producto): string[] {
  const errores: string[] = [];
  if (!p.nombre.trim()) errores.push("El nombre es obligatorio.");
  if (!Number.isFinite(p.precio)) errores.push("El precio debe ser un número.");
  else if (p.precio < 0) errores.push("El precio no puede ser negativo.");
  if (!Number.isFinite(p.stock)) errores.push("El stock debe ser un número.");
  else if (p.stock < 0) errores.push("El stock no puede ser negativo.");
  else if (!Number.isInteger(p.stock)) errores.push("El stock debe ser un número entero.");
  return errores;
}

// Registra un producto nuevo. Firestore crea la colección si aún no existe.
// Devuelve el id del documento creado.
export async function registrarProducto(p: Producto): Promise<string> {
  const errores = validarProducto(p);
  if (errores.length > 0) throw new Error(errores.join(" "));

  const datos: Producto = {
    nombre: p.nombre.trim(),
    categoria: p.categoria.trim(),
    precio: p.precio,
    stock: p.stock,
  };
  if (p.proveedor && (p.proveedor.nombre.trim() || p.proveedor.ciudad.trim())) {
    datos.proveedor = {
      nombre: p.proveedor.nombre.trim(),
      ciudad: p.proveedor.ciudad.trim(),
    };
  }

  const ref = await addDoc(productosRef, datos);
  return ref.id;
}
