import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { useState } from 'react';

import PantallaInicio from './components/PantallaInicio';
import PantallaClientes from './components/PantallaClientes';
import PantallaMovimientos from './components/PantallaMovimientos';

function App() {
  return (
    <BrowserRouter>
      <div style={{ fontFamily: 'sans-serif' }}>

        {/* Menú de Navegación con Información de Sesión */}
        <nav style={{ background: '#222', padding: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '20px' }}>
            <Link to="/" style={{ color: '#fff', textDecoration: 'none', fontWeight: 'bold' }}>Inicio</Link>
            <Link to="/Clientes" style={{ color: '#fff', textDecoration: 'none', fontWeight: 'bold' }}>Clientes</Link>
            <Link to="/Movimientos" style={{ color: '#fff', textDecoration: 'none', fontWeight: 'bold' }}>Movimientos</Link>
          </div>

          <div style={{ color: '#fff', display: 'flex', alignItems: 'center', gap: '15px' }}>
            <span><strong>Bienvenido</strong></span>  
          </div>
        </nav>

        {/* Contenedor de las Rutas Protegidas */}
        <div style={{ maxWidth: '800px', margin: '20px auto', padding: '0 20px' }}>
          <Routes>
            <Route path="/" element={<PantallaInicio />} />
            <Route path="/Clientes" element={<PantallaClientes />} />
            <Route path="/Movimientos" element={<PantallaMovimientos />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>

      </div>
    </BrowserRouter>
  );
}

export default App;