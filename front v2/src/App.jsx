import { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';

import PantallaInicio from './components/PantallaInicio';
import PantallaClientes from './components/PantallaClientes';
import PantallaMovimientos from './components/PantallaMovimientos';
import Cuentas from './components/Cuentas';
import Login from './components/Login';

const URL_LOGIN = 'http://localhost:8081/api/usuarios/login';
const AUTH_STORAGE_KEY = 'banco-auth-session';

async function leerRespuesta(res) {
  const texto = await res.text();
  try {
    return texto ? JSON.parse(texto) : null;
  } catch {
    return texto;
  }
}

function RutaPrivada({ autenticado, children }) {
  if (!autenticado) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function App() {
  const [sesion, setSesion] = useState(() => {
    try {
      const sesionGuardada = localStorage.getItem(AUTH_STORAGE_KEY);
      return sesionGuardada ? JSON.parse(sesionGuardada) : null;
    } catch {
      return null;
    }
  });

  const autenticado = Boolean(sesion?.autenticado);

  const iniciarSesion = async ({ correo, password }) => {
    const res = await fetch(URL_LOGIN, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        correo,
        password,
      }),
    });

    const data = await leerRespuesta(res);
    if (!res.ok) {
      const mensaje = typeof data === 'string' ? data : data?.mensaje || data?.message || 'Credenciales inválidas';
      throw new Error(mensaje);
    }

    const nuevaSesion = {
      autenticado: true,
      usuario: data?.usuario || data?.username || data?.nombreUsuario || data?.correo || correo,
      token: data?.token || null,
    };

    setSesion(nuevaSesion);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nuevaSesion));
  };

  const cerrarSesion = () => {
    setSesion(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  };

  return (
    <BrowserRouter>
      <div style={{ fontFamily: 'sans-serif', background: '#f5f7fb', minHeight: '100vh' }}>
        {autenticado ? (
          <nav style={{ background: '#1f2937', padding: '15px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '20px' }}>
              <Link to="/" style={{ color: '#fff', textDecoration: 'none', fontWeight: 'bold' }}>Inicio</Link>
              <Link to="/Clientes" style={{ color: '#fff', textDecoration: 'none', fontWeight: 'bold' }}>Clientes</Link>
              <Link to="/Cuentas" style={{ color: '#fff', textDecoration: 'none', fontWeight: 'bold' }}>Cuentas</Link>
              <Link to="/Movimientos" style={{ color: '#fff', textDecoration: 'none', fontWeight: 'bold' }}>Movimientos</Link>
            </div>

            <div style={{ color: '#fff', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <strong>Banco SA</strong>
              <span style={{ opacity: 0.8 }}>{sesion?.usuario}</span>
              <button type="button" onClick={cerrarSesion} style={{ padding: '6px 10px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                Cerrar sesión
              </button>
            </div>
          </nav>
        ) : null}

        <div style={{ maxWidth: '1100px', margin: '20px auto', padding: '0 20px 30px' }}>
          <Routes>
            <Route path="/login" element={autenticado ? <Navigate to="/" replace /> : <Login onLogin={iniciarSesion} />} />
            <Route path="/" element={<RutaPrivada autenticado={autenticado}><PantallaInicio /></RutaPrivada>} />
            <Route path="/Clientes" element={<RutaPrivada autenticado={autenticado}><PantallaClientes /></RutaPrivada>} />
            <Route path="/Cuentas" element={<RutaPrivada autenticado={autenticado}><Cuentas /></RutaPrivada>} />
            <Route path="/Movimientos" element={<RutaPrivada autenticado={autenticado}><PantallaMovimientos /></RutaPrivada>} />
            <Route path="*" element={<Navigate to={autenticado ? '/' : '/login'} replace />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;