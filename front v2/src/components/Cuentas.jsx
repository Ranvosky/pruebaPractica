import { useEffect, useState } from 'react';

const URL_CLIENTES = 'http://localhost:8081/api/Clientes';
const URL_CUENTAS = 'http://localhost:8081/api/Cuentas';

async function leerRespuesta(res) {
  const texto = await res.text();
  try {
    return texto ? JSON.parse(texto) : null;
  } catch {
    return texto;
  }
}

function Cuentas() {
  const fechaHoy = new Date().toISOString().split('T')[0];
  const [clientes, setClientes] = useState([]);
  const [cuentas, setCuentas] = useState([]);
  const [formCuenta, setFormCuenta] = useState({ numeroCuenta: '', fechaCreacion: fechaHoy, saldo: '0', estadoCuenta: 'activa', idCliente: '' });
  const [idEditarCuenta, setIdEditarCuenta] = useState(null);
  const [textoBusquedaCuenta, setTextoBusquedaCuenta] = useState('');
  const [mostrarGestionCuenta, setMostrarGestionCuenta] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const cargarDatos = async () => {
    try {
      const [resClientes, resCuentas] = await Promise.all([
        fetch(URL_CLIENTES),
        fetch(URL_CUENTAS),
      ]);

      const clientesData = await leerRespuesta(resClientes);
      const cuentasData = await leerRespuesta(resCuentas);

      if (!resClientes.ok) throw new Error(typeof clientesData === 'string' ? clientesData : 'Error al cargar clientes');
      if (!resCuentas.ok) throw new Error(typeof cuentasData === 'string' ? cuentasData : 'Error al cargar cuentas');

      setClientes(Array.isArray(clientesData) ? clientesData : []);
      setCuentas(Array.isArray(cuentasData) ? cuentasData : []);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los datos');
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      cargarDatos();
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const prepararEdicionCuenta = (cuenta) => {
    setFormCuenta({
      numeroCuenta: cuenta.numeroCuenta || '',
      fechaCreacion: cuenta.fechaCreacion || fechaHoy,
      saldo: cuenta.saldo ?? '0',
      estadoCuenta: cuenta.estadoCuenta || 'activa',
      idCliente: cuenta.idCliente ?? '',
    });
    setIdEditarCuenta(cuenta.idCuenta);
    setMensaje('');
    setError('');
  };

  const limpiarCuenta = () => {
    setFormCuenta({ numeroCuenta: '', fechaCreacion: fechaHoy, saldo: '0', estadoCuenta: 'activa', idCliente: '' });
    setIdEditarCuenta(null);
    setMensaje('');
    setError('');
  };

  const guardarCuenta = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');

    try {
      const payload = {
        numeroCuenta: formCuenta.numeroCuenta,
        fechaCreacion: formCuenta.fechaCreacion,
        saldo: Number(formCuenta.saldo || 0),
        estadoCuenta: formCuenta.estadoCuenta,
        idCliente: formCuenta.idCliente ? Number(formCuenta.idCliente) : null,
      };

      const url = idEditarCuenta ? `${URL_CUENTAS}/${idEditarCuenta}` : URL_CUENTAS;
      const method = idEditarCuenta ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await leerRespuesta(res);
      if (!res.ok) throw new Error(typeof data === 'string' ? data : 'No se pudo guardar la cuenta');

      setMensaje(idEditarCuenta ? 'Cuenta actualizada correctamente' : 'Cuenta creada correctamente');
      limpiarCuenta();
      cargarDatos();
    } catch (err) {
      setError(err.message || 'Error en la cuenta');
    }
  };

  const desactivarCuenta = async (id) => {
    try {
      const res = await fetch(`${URL_CUENTAS}/${id}`, { method: 'DELETE' });
      const data = await leerRespuesta(res);
      if (!res.ok) throw new Error(typeof data === 'string' ? data : 'No se pudo desactivar la cuenta');
      setMensaje(typeof data === 'string' ? data : 'Cuenta desactivada');
      cargarDatos();
    } catch (err) {
      setError(err.message || 'Error al desactivar la cuenta');
    }
  };

  const nombreCliente = (idCliente) => {
    const cliente = clientes.find((item) => Number(item.idCliente) === Number(idCliente));
    return cliente ? cliente.nombreCliente : 'Sin cliente';
  };

  const cuentasFiltradas = cuentas.filter((cuenta) => {
    const texto = textoBusquedaCuenta.trim().toLowerCase();
    if (!texto) return true;

    const cliente = nombreCliente(cuenta.idCliente);
    return [cuenta.numeroCuenta, cliente]
      .filter(Boolean)
      .some((valor) => String(valor).toLowerCase().includes(texto));
  });

  return (
    <div className="screen-page" style={{ display: 'grid', gap: '20px' }}>
      <div>
        <button
          type="button"
          onClick={() => setMostrarGestionCuenta(!mostrarGestionCuenta)}
          style={{ padding: '10px 14px', background: '#1f2937', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
        >
          {mostrarGestionCuenta ? 'Ocultar gestión de cuentas' : 'Mostrar gestión de cuentas'}
        </button>
      </div>

      {mostrarGestionCuenta ? (
        <div className="screen-card" style={{ padding: '20px' }}>
          <h2 className="screen-title">Cuentas</h2>
          <p className="screen-subtitle">Administra cuentas, asigna clientes y consulta saldos por cliente.</p>

          {mensaje ? <div style={{ background: '#e8f5e9', color: '#2e7d32', padding: '10px', borderRadius: '8px', marginBottom: '12px' }}>{mensaje}</div> : null}
          {error ? <div style={{ background: '#ffebee', color: '#c62828', padding: '10px', borderRadius: '8px', marginBottom: '12px' }}>{error}</div> : null}

          <form onSubmit={guardarCuenta} style={{ border: '1px solid #e5e7eb', padding: '14px', borderRadius: '10px' }}>
            <h3>{idEditarCuenta ? 'Editar cuenta' : 'Crear cuenta'}</h3>
            <div style={{ display: 'grid', gap: '10px' }}>
              <label>
                Número de cuenta
                <input type="text" value={formCuenta.numeroCuenta} onChange={(e) => setFormCuenta({ ...formCuenta, numeroCuenta: e.target.value })} style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
              </label>
              <label>
                Fecha de creación
                <input type="date" value={formCuenta.fechaCreacion || fechaHoy} onChange={(e) => setFormCuenta({ ...formCuenta, fechaCreacion: e.target.value })} style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
              </label>
              <label>
                Saldo inicial
                <input type="number" step="0.01" value={formCuenta.saldo} onChange={(e) => setFormCuenta({ ...formCuenta, saldo: e.target.value })} style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
              </label>
              <label>
                Cliente asignado
                <select value={formCuenta.idCliente} onChange={(e) => setFormCuenta({ ...formCuenta, idCliente: e.target.value })} style={{ width: '100%', padding: '8px', marginTop: '5px' }}>
                  <option value="">Seleccione un cliente</option>
                  {clientes.map((cliente) => (
                    <option key={cliente.idCliente} value={cliente.idCliente}>{cliente.nombreCliente}</option>
                  ))}
                </select>
              </label>
              <label>
                Estado
                <select value={formCuenta.estadoCuenta} onChange={(e) => setFormCuenta({ ...formCuenta, estadoCuenta: e.target.value })} style={{ width: '100%', padding: '8px', marginTop: '5px' }}>
                  <option value="activa">Activa</option>
                  <option value="inactiva">Inactiva</option>
                </select>
              </label>
            </div>
            <div style={{ marginTop: '12px' }}>
              <button type="submit" style={{ padding: '10px 14px', background: idEditarCuenta ? '#f59e0b' : '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', marginRight: '10px' }}>
                {idEditarCuenta ? 'Actualizar' : 'Guardar'}
              </button>
              {idEditarCuenta ? (
                <button type="button" onClick={limpiarCuenta} style={{ padding: '10px 14px', background: '#6b7280', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                  Cancelar
                </button>
              ) : null}
            </div>
          </form>
        </div>
      ) : null}

      <div className="screen-card" style={{ padding: '20px' }}>
        <h3 className="screen-section-title">Cuentas registradas</h3>
        <label style={{ display: 'block', marginBottom: '12px' }}>
          Buscar por cuenta o cliente
          <input
            type="text"
            value={textoBusquedaCuenta}
            onChange={(e) => setTextoBusquedaCuenta(e.target.value)}
            placeholder="Ej: 123456 o Marta"
            style={{ width: '100%', padding: '8px', marginTop: '5px' }}
          />
        </label>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f3f4f6' }}>
              <th style={{ padding: '8px', textAlign: 'left' }}>Cuenta</th>
              <th style={{ padding: '8px', textAlign: 'left' }}>Cliente</th>
              <th style={{ padding: '8px', textAlign: 'left' }}>Saldo</th>
              <th style={{ padding: '8px', textAlign: 'left' }}>Estado</th>
              <th style={{ padding: '8px', textAlign: 'left' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cuentasFiltradas.length > 0 ? (
              cuentasFiltradas.map((cuenta) => (
                <tr key={cuenta.idCuenta}>
                  <td style={{ padding: '8px' }}>{cuenta.numeroCuenta}</td>
                  <td style={{ padding: '8px' }}>{nombreCliente(cuenta.idCliente)}</td>
                  <td style={{ padding: '8px' }}>${Number(cuenta.saldo || 0).toFixed(2)}</td>
                  <td style={{ padding: '8px' }}>{cuenta.estadoCuenta}</td>
                  <td style={{ padding: '8px' }}>
                    <button onClick={() => prepararEdicionCuenta(cuenta)} style={{ padding: '6px 10px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', marginRight: '8px' }}>
                      Editar
                    </button>
                    <button onClick={() => desactivarCuenta(cuenta.idCuenta)} style={{ padding: '6px 10px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                      Desactivar
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="screen-empty" style={{ padding: '12px', textAlign: 'center' }}>
                  No se encontraron cuentas con ese criterio.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Cuentas;