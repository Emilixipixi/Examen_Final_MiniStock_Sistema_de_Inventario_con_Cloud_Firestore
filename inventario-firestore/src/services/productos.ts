import { addDoc, collection } from "firebase/firestore";
import { db } from "../firebase";
import type { Producto } from "../types";

export const COLECCION_PRODUCTOS = "productos";
export const productosRef = collection(db, COLECCION_PRODUCTOS);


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
