import { useEffect, useState } from "react";
import {
  collection,
  query,
  orderBy,
  limit,
  startAfter,
  getDocs,
  documentId,
} from "firebase/firestore";
import type { QueryDocumentSnapshot, QuerySnapshot } from "firebase/firestore";
import { db } from "../firebase";

const TAMANO_PAGINA = 5;

type Producto = {
  id: string;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
};


type Cursor = QueryDocumentSnapshot | null;


function consultaPagina(cursor: Cursor) {
  const base = [
   
    orderBy("nombre", "asc"),
    orderBy(documentId(), "asc"),
  ];
  if (cursor === null) {
    return query(collection(db, "productos"), ...base, limit(TAMANO_PAGINA));
  }
  return query(collection(db, "productos"), ...base, startAfter(cursor), limit(TAMANO_PAGINA));
}

function ListadoPaginado() {
  const [productos, setProductos] = useState<Producto[]>([]);
  
  const [cursores, setCursores] = useState<Cursor[]>([null]);
  const [pagina, setPagina] = useState(0);
  const [ultimoDoc, setUltimoDoc] = useState<Cursor>(null);
  const [hayMas, setHayMas] = useState(false);
  const [cargando, setCargando] = useState(true); // true: la primera página se carga al abrir
  const [mensaje, setMensaje] = useState("");

 
  const mostrar = (datos: QuerySnapshot) => {
    if (datos.empty) return 0;
    const lista: Producto[] = datos.docs.map((d) => ({ id: d.id, ...d.data() } as Producto));
    setProductos(lista);
    setUltimoDoc(datos.docs[datos.docs.length - 1]);
    
    setHayMas(datos.size === TAMANO_PAGINA);
    return datos.size;
  };

  const mostrarError = (error: unknown) => {
    console.error(error);
    setMensaje("Error al cargar la página: " + (error as Error).message);
    return 0;
  };

  
  const cargarPagina = (cursor: Cursor) =>
    getDocs(consultaPagina(cursor))
      .then(mostrar)
      .catch(mostrarError)
      .finally(() => setCargando(false));

 
  useEffect(() => {
    getDocs(consultaPagina(null))
      .then(mostrar)
      .catch(mostrarError)
      .finally(() => setCargando(false));
  }, []);

  const siguiente = async () => {
    setCargando(true);
   
    const recibidos = await cargarPagina(ultimoDoc);
    if (recibidos === 0) {
    
      setHayMas(false);
      setMensaje("No hay más productos");
      return;
    }
    setMensaje("");
    setCursores([...cursores, ultimoDoc]);
    setPagina(pagina + 1);
  };

  const anterior = async () => {
    setCargando(true);
   
    const cursorAnterior = cursores[pagina - 1];
    await cargarPagina(cursorAnterior);
    setMensaje("");
    setCursores(cursores.slice(0, pagina)); 
    setPagina(pagina - 1);
  };

  const volverAlInicio = async () => {
    setCargando(true);
    await cargarPagina(null);
    setMensaje("");
    setCursores([null]);
    setPagina(0);
  };

  return (
    <div>
      <h2>Listado paginado</h2>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Nombre</th>
            <th>Categoria</th>
            <th>Precio</th>
            <th>Stock</th>
          </tr>
        </thead>
        <tbody>
          {productos.map((p, i) => (
            <tr key={p.id}>
              <td>{pagina * TAMANO_PAGINA + i + 1}</td>
              <td>{p.nombre}</td>
              <td>{p.categoria}</td>
              <td>{p.precio}</td>
              <td>{p.stock}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="paginacion">
        <button onClick={anterior} disabled={cargando || pagina === 0}>
          Anterior
        </button>
        <span>Página {pagina + 1}</span>
        <button onClick={siguiente} disabled={cargando || !hayMas}>
          Siguiente
        </button>
        <button onClick={volverAlInicio} disabled={cargando}>
          Recargar
        </button>
      </div>
      <p>{mensaje}</p>
    </div>
  );
}

export default ListadoPaginado;
