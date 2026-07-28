import { useState } from 'react';

function Login({ onLogin }) {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setError('');

    if (!correo.trim() || !password.trim()) {
      setError('Ingresa correo y contraseña');
      return;
    }

    try {
      setCargando(true);
      await onLogin({ correo: correo.trim(), password });
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="screen-page" style={{ minHeight: '70vh', display: 'grid', placeItems: 'center' }}>
      <div className="screen-card" style={{ width: '100%', maxWidth: '420px', padding: '24px' }}>
        <h2 className="screen-title" style={{ marginBottom: '8px' }}>Iniciar sesión</h2>
        <p className="screen-subtitle" style={{ marginBottom: '16px' }}>Accede con tus credenciales para usar el sistema bancario.</p>

        {error ? <div style={{ background: '#ffebee', color: '#c62828', padding: '10px', borderRadius: '8px', marginBottom: '12px' }}>{error}</div> : null}

        <form onSubmit={manejarEnvio}>
          <div style={{ display: 'grid', gap: '10px' }}>
            <label>
              Correo
              <input type="text" value={correo} onChange={(e) => setCorreo(e.target.value)} style={{ width: '100%', padding: '8px', marginTop: '5px' }} autoComplete="username" />
            </label>
            <label>
              Contraseña
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '100%', padding: '8px', marginTop: '5px' }} autoComplete="current-password" />
            </label>
          </div>
          <button type="submit" disabled={cargando} style={{ marginTop: '14px', width: '100%', padding: '10px 14px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', opacity: cargando ? 0.7 : 1 }}>
            {cargando ? 'Ingresando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
