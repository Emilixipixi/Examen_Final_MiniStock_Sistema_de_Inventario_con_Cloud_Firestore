import FormularioProducto from "./components/FormularioProducto";
import "./App.css";

function App() {
  return (
    <main className="app">
      <header>
        <h1>MiniStock</h1>
        <p>Sistema de inventario con Cloud Firestore</p>
      </header>

      {/* Actividad 1: registro de productos */}
      <FormularioProducto />
    </main>
  );
}

export default App;
