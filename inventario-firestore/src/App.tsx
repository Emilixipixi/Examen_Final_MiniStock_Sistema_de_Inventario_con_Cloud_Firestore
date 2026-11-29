import { useEffect, useState } from "react";
import { collection, addDoc, onSnapshot, updateDoc, deleteDoc, doc, query, where, orderBy } from "firebase/firestore";
import { db } from "./firebase";
import "./App.css";
import ListadoPaginado from "./components/ListadoPaginado";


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
 
  const [editandoId, setEditandoId] = useState("");


  const [soloTecnologia, setSoloTecnologia] = useState(false);

 
  useEffect(() => {
    let consulta = query(collection(db, "productos"));

    if (soloTecnologia) {
      // El filtro lo hace Firestore, no JavaScript
      consulta = query(
        collection(db, "productos"),
        where("categoria", "==", "Tecnologia"),
        where("stock", ">", 0),
        orderBy("stock", "asc")
      );
    }

    const dejarDeEscuchar = onSnapshot(
      consulta,
      (datos) => {
        const lista: Producto[] = [];
        datos.forEach((d) => {
          lista.push({ id: d.id, ...d.data() } as Producto);
        });
        setProductos(lista);
      },
      (error) => {
        // Si falta el índice compuesto, Firestore devuelve aquí el enlace para crearlo
        console.error(error);
        setProductos([]); // no seguir mostrando la lista anterior como si fuera el resultado
        setMensaje("Error en la consulta: " + error.message);
      }
    );
   
    return () => {
      dejarDeEscuchar();
    };
  }, [soloTecnologia]);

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
   
    if (nombre === "") {
      setMensaje("El nombre es obligatorio");
      return;
    }
    if (categoria === "") {
      setMensaje("Selecciona una categoria");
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

      await updateDoc(doc(db, "productos", editandoId), {
        nombre: nombre,
        categoria: categoria,
        precio: Number(precio),
        stock: Number(stock),
      });
      setMensaje("Producto actualizado correctamente");
    }

    limpiarFormulario();
  };

  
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
  };

  return (
    <div className="contenedor">
      <h1>MiniStock</h1>
      <h2>{editandoId === "" ? "Registrar producto" : "Editar producto"}</h2>

      <input placeholder="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
      {/* Lista fija para que "Tecnologia" se guarde siempre igual (sin tilde) y coincida con la consulta */}
      <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
        <option value="">-- Categoria --</option>
        <option value="Tecnologia">Tecnologia</option>
        <option value="Hogar">Hogar</option>
        <option value="Oficina">Oficina</option>
        <option value="Alimentos">Alimentos</option>
        <option value="Otros">Otros</option>
      </select>
      <input type="number" placeholder="Precio" value={precio} onChange={(e) => setPrecio(e.target.value)} />
      <input type="number" placeholder="Stock" value={stock} onChange={(e) => setStock(e.target.value)} />

    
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
      <label>
        <input
          type="checkbox"
          checked={soloTecnologia}
          onChange={(e) => setSoloTecnologia(e.target.checked)}
        />
        Mostrar solo Tecnología con stock
      </label>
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

      <ListadoPaginado />
    </div>
  );
}

export default App;
