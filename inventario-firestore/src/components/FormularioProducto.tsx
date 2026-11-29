// Actividad 1: formulario para registrar productos en Firestore
import { useState } from "react";
import type { FormEvent } from "react";
import { registrarProducto, validarProducto } from "../services/productos";
import type { Producto } from "../types";

const VACIO = {
  nombre: "",
  categoria: "",
  precio: "",
  stock: "",
  proveedorNombre: "",
  proveedorCiudad: "",
};

type Campos = typeof VACIO;

export default function FormularioProducto() {
  const [campos, setCampos] = useState<Campos>(VACIO);
  const [errores, setErrores] = useState<string[]>([]);
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  const cambiar = (campo: keyof Campos, valor: string) =>
    setCampos((c) => ({ ...c, [campo]: valor }));

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMensaje("");

    const producto: Producto = {
      nombre: campos.nombre,
      categoria: campos.categoria,
      precio: campos.precio.trim() === "" ? NaN : Number(campos.precio),
      stock: campos.stock.trim() === "" ? NaN : Number(campos.stock),
      proveedor: { nombre: campos.proveedorNombre, ciudad: campos.proveedorCiudad },
    };

    const errs = validarProducto(producto);
    setErrores(errs);
    if (errs.length > 0) return;

    setGuardando(true);
    try {
      const id = await registrarProducto(producto);
      setMensaje(`Producto registrado correctamente (id: ${id}).`);
      setCampos(VACIO);
    } catch (err) {
      setErrores([`No se pudo registrar: ${(err as Error).message}`]);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      <h2>Registrar producto</h2>

      <label>
        Nombre *
        <input value={campos.nombre} onChange={(e) => cambiar("nombre", e.target.value)} placeholder="Laptop HP" />
      </label>
      <label>
        Categoría
        <input value={campos.categoria} onChange={(e) => cambiar("categoria", e.target.value)} placeholder="Tecnología" />
      </label>
      <label>
        Precio *
        <input type="number" min="0" step="0.01" value={campos.precio} onChange={(e) => cambiar("precio", e.target.value)} placeholder="850" />
      </label>
      <label>
        Stock *
        <input type="number" min="0" step="1" value={campos.stock} onChange={(e) => cambiar("stock", e.target.value)} placeholder="10" />
      </label>

      <fieldset>
        <legend>Proveedor (opcional)</legend>
        <label>
          Nombre
          <input value={campos.proveedorNombre} onChange={(e) => cambiar("proveedorNombre", e.target.value)} placeholder="Distribuidora ABC" />
        </label>
        <label>
          Ciudad
          <input value={campos.proveedorCiudad} onChange={(e) => cambiar("proveedorCiudad", e.target.value)} placeholder="Quito" />
        </label>
      </fieldset>

      {errores.length > 0 && (
        <ul className="errores">
          {errores.map((er) => <li key={er}>{er}</li>)}
        </ul>
      )}
      {mensaje && <p className="exito">{mensaje}</p>}

      <button type="submit" disabled={guardando}>
        {guardando ? "Guardando..." : "Registrar producto"}
      </button>
    </form>
  );
}
