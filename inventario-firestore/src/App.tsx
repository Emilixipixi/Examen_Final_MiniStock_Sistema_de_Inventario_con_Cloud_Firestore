import { useEffect, useState } from "react";
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "./firebase";
import "./App.css";

// Asi se ve un producto en la lista
type Producto = {
  id: string;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
  proveedor?: { nombre: string; ciudad: string };
};

function App() {
  const [nombre, setNombre] = useState("");
  const [categoria, setCategoria] = useState("");
  const [precio, setPrecio] = useState("");
  const [stock, setStock] = useState("");
  const [proveedorNombre, setProveedorNombre] = useState("");
  const [proveedorCiudad, setProveedorCiudad] = useState("");
  const [mensaje, setMensaje] = useState("");

  const [productos, setProductos] = useState<Producto[]>([]);
  // Si tiene un id, estamos editando ese producto
  const [editandoId, setEditandoId] = useState("");

  // Leer todos los productos de Firestore
  const cargarProductos = async () => {
    const datos = await getDocs(collection(db, "productos"));
    const lista: Producto[] = [];
    datos.forEach((d) => {
      lista.push({ id: d.id, ...d.data() } as Producto);
    });
    setProductos(lista);
  };

  // Cargar la lista al abrir la pagina
  useEffect(() => {
    getDocs(collection(db, "productos")).then((datos) => {
      const lista: Producto[] = [];
      datos.forEach((d) => {
        lista.push({ id: d.id, ...d.data() } as Producto);
      });
      setProductos(lista);
    });
  }, []);

  const limpiarFormulario = () => {
    setNombre("");
    setCategoria("");
    setPrecio("");
    setStock("");
    setProveedorNombre("");
    setProveedorCiudad("");
    setEditandoId("");
  };

  const guardarProducto = async () => {
    // Validaciones
    if (nombre === "") {
      setMensaje("El nombre es obligatorio");
      return;
    }
    if (precio === "" || Number(precio) < 0) {
      setMensaje("El precio no puede ser negativo");
      return;
    }
    if (stock === "" || Number(stock) < 0) {
      setMensaje("El stock no puede ser negativo");
      return;
    }

    if (editandoId === "") {
      // Crear un producto nuevo, con el proveedor como Map
      await addDoc(collection(db, "productos"), {
        nombre: nombre,
        categoria: categoria,
        precio: Number(precio),
        stock: Number(stock),
        proveedor: {
          nombre: proveedorNombre,
          ciudad: proveedorCiudad,
        },
      });
      setMensaje("Producto registrado correctamente");
    } else {
      // Actualizar el mismo documento
      await updateDoc(doc(db, "productos", editandoId), {
        nombre: nombre,
        categoria: categoria,
        precio: Number(precio),
        stock: Number(stock),
      });
      setMensaje("Producto actualizado correctamente");
    }

    limpiarFormulario();
    cargarProductos();
  };

  // Pasar los datos del producto al formulario
  const editarProducto = (p: Producto) => {
    setNombre(p.nombre);
    setCategoria(p.categoria);
    setPrecio(String(p.precio));
    setStock(String(p.stock));
    setEditandoId(p.id);
    setMensaje("Editando: " + p.nombre);
  };

  const eliminarProducto = async (id: string) => {
    await deleteDoc(doc(db, "productos", id));
    setMensaje("Producto eliminado");
    cargarProductos();
  };

  return (
    <div className="contenedor">
      <h1>MiniStock</h1>
      <h2>{editandoId === "" ? "Registrar producto" : "Editar producto"}</h2>

      <input placeholder="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
      <input placeholder="Categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)} />
      <input type="number" placeholder="Precio" value={precio} onChange={(e) => setPrecio(e.target.value)} />
      <input type="number" placeholder="Stock" value={stock} onChange={(e) => setStock(e.target.value)} />

      {/* El proveedor solo se pide al crear */}
      {editandoId === "" && (
        <>
          <input placeholder="Proveedor - nombre" value={proveedorNombre} onChange={(e) => setProveedorNombre(e.target.value)} />
          <input placeholder="Proveedor - ciudad" value={proveedorCiudad} onChange={(e) => setProveedorCiudad(e.target.value)} />
        </>
      )}

      <button onClick={guardarProducto}>{editandoId === "" ? "Guardar" : "Actualizar"}</button>
      {editandoId !== "" && <button onClick={limpiarFormulario}>Cancelar</button>}

      <p>{mensaje}</p>

      <h2>Lista de productos</h2>
      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Categoria</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Proveedor</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {productos.map((p) => (
            <tr key={p.id}>
              <td>{p.nombre}</td>
              <td>{p.categoria}</td>
              <td>{p.precio}</td>
              <td>{p.stock}</td>
              <td>{p.proveedor ? p.proveedor.nombre + " - " + p.proveedor.ciudad : ""}</td>
              <td>
                <button onClick={() => editarProducto(p)}>Editar</button>
                <button onClick={() => eliminarProducto(p.id)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
