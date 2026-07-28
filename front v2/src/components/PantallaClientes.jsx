import { Fragment, useEffect, useState } from 'react';

const URL_API = 'http://localhost:8081/api/Clientes';
const URL_CUENTAS_POR_CLIENTE = 'http://localhost:8081/api/cuentas/cliente';

async function leerRespuesta(res) {
  const texto = await res.text();
  try {
    return texto ? JSON.parse(texto) : null;
  } catch {
    return texto;
  }
}

function PantallaClientes() {
  const [clientes, setClientes] = useState([]);
  const [nombreCliente, setNombreCliente] = useState('');
  const [identidadCliente, setIdentidadCliente] = useState('');
  const [estadoCliente, setEstadoCliente] = useState('activo');
  const [idEditar, setIdEditar] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [textoBusqueda, setTextoBusqueda] = useState('');
  const [clienteExpandidoId, setClienteExpandidoId] = useState(null);
  const [cuentasClienteExpandido, setCuentasClienteExpandido] = useState([]);
  const [cargandoCuentasClienteId, setCargandoCuentasClienteId] = useState(null);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const traerClientes = async () => {
    try {
      const res = await fetch(URL_API);
      const data = await leerRespuesta(res);
      if (!res.ok) throw new Error(typeof data === 'string' ? data : 'No se pudieron cargar los clientes');
      setClientes(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Error al cargar clientes');
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      traerClientes();
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const traerCuentasPorCliente = async (idCliente) => {
    if (Number(clienteExpandidoId) === Number(idCliente)) {
      setClienteExpandidoId(null);
      setCuentasClienteExpandido([]);
      setCargandoCuentasClienteId(null);
      return;
    }

    setClienteExpandidoId(idCliente);
    setCargandoCuentasClienteId(idCliente);
    setCuentasClienteExpandido([]);
    setMensaje('');
    setError('');

    try {
      const res = await fetch(`${URL_CUENTAS_POR_CLIENTE}/${idCliente}`);
      const data = await leerRespuesta(res);
      if (!res.ok) throw new Error(typeof data === 'string' ? data : 'No se pudieron cargar las cuentas del cliente');
      setCuentasClienteExpandido(Array.isArray(data) ? data : []);
    } catch (err) {
      setCuentasClienteExpandido([]);
      setError(err.message || 'Error al cargar cuentas del cliente');
    } finally {
      setCargandoCuentasClienteId(null);
    }
  };

  const prepararEdicion = (cliente) => {
    setNombreCliente(cliente.nombreCliente || '');
    setIdentidadCliente(cliente.identidadCliente || '');
    setEstadoCliente(cliente.estadoCliente || 'activo');
    setIdEditar(cliente.idCliente);
    setMostrarFormulario(true);
    setMensaje('');
    setError('');
  };

  const limpiarFormulario = () => {
    setNombreCliente('');
    setIdentidadCliente('');
    setEstadoCliente('activo');
    setIdEditar(null);
    setMostrarFormulario(false);
    setMensaje('');
    setError('');
  };

  const manejarEnvioFormulario = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');

    if (!nombreCliente.trim() || !identidadCliente.trim()) {
      setError('Completa nombre e identidad del cliente');
      return;
    }

    const datosCliente = { nombreCliente, identidadCliente, estadoCliente };

    try {
      const url = idEditar === null ? URL_API : `${URL_API}/${idEditar}`;
      const method = idEditar === null ? 'POST' : 'PUT';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datosCliente),
      });
      const data = await leerRespuesta(res);
      if (!res.ok) throw new Error(typeof data === 'string' ? data : 'No se pudo guardar el cliente');

      setMensaje(idEditar ? 'Cliente actualizado correctamente' : 'Cliente creado correctamente');
      limpiarFormulario();
      traerClientes();
    } catch (err) {
      setError(err.message || 'Error al guardar el cliente');
    }
  };

  const desactivarCliente = async (id) => {
    try {
      const res = await fetch(`${URL_API}/${id}`, { method: 'DELETE' });
      const data = await leerRespuesta(res);
      if (!res.ok) throw new Error(typeof data === 'string' ? data : 'No se pudo desactivar el cliente');
      setMensaje(typeof data === 'string' ? data : 'Cliente desactivado');
      traerClientes();
    } catch (err) {
      setError(err.message || 'Error al desactivar cliente');
    }
  };

  const clientesFiltrados = clientes.filter((cliente) => {
    const texto = textoBusqueda.trim().toLowerCase();
    if (!texto) return true;

    return [cliente.nombreCliente, cliente.identidadCliente, cliente.estadoCliente, cliente.idCliente?.toString()]
      .filter(Boolean)
      .some((valor) => String(valor).toLowerCase().includes(texto));
  });

  return (
    <div className="screen-page screen-card" style={{ padding: '20px' }}>
      <h2 className="screen-title">Gestión de clientes</h2>
      <p className="screen-subtitle">Crea, edita o desactiva clientes y mantén su estado visible.</p>

      {mensaje ? <div style={{ background: '#e8f5e9', color: '#2e7d32', padding: '10px', borderRadius: '8px', marginBottom: '12px' }}>{mensaje}</div> : null}
      {error ? <div style={{ background: '#ffebee', color: '#c62828', padding: '10px', borderRadius: '8px', marginBottom: '12px' }}>{error}</div> : null}

      {!mostrarFormulario ? (
        <div style={{ marginBottom: '20px' }}>
          <button
            type="button"
            onClick={() => {
              setMostrarFormulario(true);
              setMensaje('');
              setError('');
            }}
            style={{ padding: '10px 14px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
          >
            Agregar cliente
          </button>
        </div>
      ) : (
        <form onSubmit={manejarEnvioFormulario} style={{ marginBottom: '20px' }}>
          <h3>{idEditar ? 'Modificar cliente' : 'Crear cliente'}</h3>
          <div style={{ display: 'grid', gap: '10px' }}>
            <label>
              Nombre
              <input type="text" value={nombreCliente} onChange={(e) => setNombreCliente(e.target.value)} style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
            </label>
            <label>
              Identidad
              <input
                type="text"
                value={identidadCliente}
                onChange={(e) => setIdentidadCliente(e.target.value.replace(/\D/g, ''))}
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                inputMode="numeric"
                minLength={13}
                maxLength={13}
                pattern="\d{13}"
                title="Debe ser un número de 13 dígitos"
              />
            </label>
            <label>
              Estado
              <select value={estadoCliente} onChange={(e) => setEstadoCliente(e.target.value)} style={{ width: '100%', padding: '8px', marginTop: '5px' }}>
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </label>
          </div>
          <div style={{ marginTop: '12px' }}>
            <button type="submit" style={{ padding: '10px 14px', background: idEditar ? '#f59e0b' : '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', marginRight: '10px' }}>
              {idEditar ? 'Actualizar' : 'Guardar'}
            </button>
            <button type="button" onClick={limpiarFormulario} style={{ padding: '10px 14px', background: '#6b7280', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
              Cancelar
            </button>
          </div>
        </form>
      )}

      <h3 className="screen-section-title">Clientes registrados</h3>
      <label style={{ display: 'block', marginBottom: '12px' }}>
        Buscar cliente
        <input
          type="text"
          value={textoBusqueda}
          onChange={(e) => setTextoBusqueda(e.target.value)}
          placeholder="Nombre, identidad o estado"
          style={{ width: '100%', padding: '8px', marginTop: '5px' }}
        />
      </label>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: '#f3f4f6' }}>
            <th style={{ padding: '8px', textAlign: 'left' }}>ID</th>
            <th style={{ padding: '8px', textAlign: 'left' }}>Nombre</th>
            <th style={{ padding: '8px', textAlign: 'left' }}>Identidad</th>
            <th style={{ padding: '8px', textAlign: 'left' }}>Estado</th>
            <th style={{ padding: '8px', textAlign: 'left' }}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {clientesFiltrados.length > 0 ? (
            clientesFiltrados.map((cliente) => (
              <Fragment key={cliente.idCliente}>
                <tr>
                  <td style={{ padding: '8px' }}>{cliente.idCliente}</td>
                  <td style={{ padding: '8px' }}>{cliente.nombreCliente}</td>
                  <td style={{ padding: '8px' }}>{cliente.identidadCliente}</td>
                  <td style={{ padding: '8px' }}>{cliente.estadoCliente}</td>
                  <td style={{ padding: '8px' }}>
                    <button onClick={() => prepararEdicion(cliente)} style={{ padding: '6px 10px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', marginRight: '8px' }}>
                      Editar
                    </button>
                    <button onClick={() => traerCuentasPorCliente(cliente.idCliente)} style={{ padding: '6px 10px', background: '#374151', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', marginRight: '8px' }}>
                      {Number(clienteExpandidoId) === Number(cliente.idCliente) ? 'Ocultar cuentas' : 'Ver cuentas'}
                    </button>
                    {cliente.estadoCliente === 'activo' && (
                      <button onClick={() => desactivarCliente(cliente.idCliente)} style={{ padding: '6px 10px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                        Desactivar
                      </button>
                    )}
                  </td>
                </tr>
                {Number(clienteExpandidoId) === Number(cliente.idCliente) && (
                  <tr>
                    <td colSpan="5" style={{ padding: '12px', background: '#f9fafb', borderTop: '1px solid #e5e7eb' }}>
                      <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>Cuentas de {cliente.nombreCliente}</div>
                      {Number(cargandoCuentasClienteId) === Number(cliente.idCliente) ? (
                        <p className="screen-muted" style={{ margin: 0 }}>Cargando cuentas del cliente...</p>
                      ) : cuentasClienteExpandido.length === 0 ? (
                        <p className="screen-muted" style={{ margin: 0 }}>No hay cuentas registradas para este cliente.</p>
                      ) : (
                        <div style={{ display: 'grid', gap: '10px' }}>
                          {cuentasClienteExpandido.map((cuenta) => (
                            <div key={cuenta.idCuenta} style={{ border: '1px solid #d1d5db', borderRadius: '8px', padding: '12px', background: '#fff' }}>
                              <div style={{ fontWeight: 'bold' }}>{cuenta.numeroCuenta}</div>
                              <div className="screen-muted" style={{ marginTop: '4px' }}>Saldo: ${Number(cuenta.saldo || 0).toFixed(2)}</div>
                              <div className="screen-muted">Estado: {cuenta.estadoCuenta}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                )}
              </Fragment>
            ))
          ) : (
            <tr>
              <td colSpan="5" className="screen-empty" style={{ padding: '12px', textAlign: 'center' }}>
                No se encontraron clientes con ese criterio.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default PantallaClientes;
