import { useEffect, useState } from 'react';

const URL_CUENTAS = 'http://localhost:8081/api/Cuentas';
const URL_MOVIMIENTOS = 'http://localhost:8081/api/movimientos';

async function leerRespuesta(res) {
  const texto = await res.text();
  try {
    return texto ? JSON.parse(texto) : null;
  } catch {
    return texto;
  }
}

function SearchableCuentaSelect({ label, value, onChange, cuentas, mostrarSaldo = false }) {
  const [textoBusqueda, setTextoBusqueda] = useState('');
  const [mostrarOpciones, setMostrarOpciones] = useState(false);

  const construirEtiquetaCuenta = (cuenta) => (
    mostrarSaldo
      ? `${cuenta.numeroCuenta} - saldo $${Number(cuenta.saldo || 0).toFixed(2)}`
      : cuenta.numeroCuenta
  );

  const cuentasFiltradas = cuentas.filter((cuenta) => {
    const texto = textoBusqueda.trim().toLowerCase();
    if (!texto) return true;

    return [cuenta.numeroCuenta, cuenta.idCuenta?.toString()]
      .filter(Boolean)
      .some((valor) => String(valor).toLowerCase().includes(texto));
  });

  const cuentaSeleccionada = cuentas.find((cuenta) => String(cuenta.idCuenta) === String(value));
  const textoSeleccionado = cuentaSeleccionada ? construirEtiquetaCuenta(cuentaSeleccionada) : '';
  const valorInput = mostrarOpciones ? textoBusqueda : textoSeleccionado;

  return (
    <label>
      {label}
      <div style={{ position: 'relative', marginTop: '5px' }}>
        <input
          type="text"
          value={valorInput}
          onFocus={() => {
            setMostrarOpciones(true);
            setTextoBusqueda('');
          }}
          onBlur={() => {
            setTimeout(() => {
              setMostrarOpciones(false);
              setTextoBusqueda('');
            }, 100);
          }}
          onChange={(e) => {
            setTextoBusqueda(e.target.value);
            onChange('');
            setMostrarOpciones(true);
          }}
          placeholder="Escriba para filtrar cuentas"
          style={{ width: '100%', padding: '8px' }}
        />

        {mostrarOpciones && (
          <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, maxHeight: '180px', overflowY: 'auto', border: '1px solid #d1d5db', borderRadius: '8px', background: '#fff', zIndex: 5, color: '#111827' }}>
            {cuentasFiltradas.length > 0 ? (
              cuentasFiltradas.slice(0, 20).map((cuenta) => (
                <button
                  key={cuenta.idCuenta}
                  type="button"
                  onMouseDown={() => {
                    onChange(String(cuenta.idCuenta));
                    setMostrarOpciones(false);
                    setTextoBusqueda('');
                  }}
                  style={{ width: '100%', textAlign: 'left', border: 'none', borderBottom: '1px solid #e5e7eb', background: '#fff', color: '#111827', padding: '8px', cursor: 'pointer' }}
                >
                  {construirEtiquetaCuenta(cuenta)}
                </button>
              ))
            ) : (
              <div className="screen-empty" style={{ padding: '8px', color: '#4b5563' }}>
                No hay cuentas que coincidan.
              </div>
            )}
          </div>
        )}
      </div>
    </label>
  );
}

function PantallaMovimientos() {
  const [cuentas, setCuentas] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [transferencia, setTransferencia] = useState({ cuentaOrigen: '', cuentaDestino: '', monto: '', usuario: 'admin', descripcion: 'Transferencia entre cuentas' });
  const [movimientoManual, setMovimientoManual] = useState({ cuentaId: '', tipoMovimiento: 'CREDITO', monto: '', usuario: 'admin', descripcion: 'Ajuste manual' });
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const cargarDatos = async () => {
    try {
      const [resCuentas, resMovimientos] = await Promise.all([
        fetch(URL_CUENTAS),
        fetch(URL_MOVIMIENTOS),
      ]);

      const cuentasData = await leerRespuesta(resCuentas);
      const movimientosData = await leerRespuesta(resMovimientos);

      if (!resCuentas.ok) throw new Error(typeof cuentasData === 'string' ? cuentasData : 'Error al cargar cuentas');
      if (!resMovimientos.ok) throw new Error(typeof movimientosData === 'string' ? movimientosData : 'Error al cargar movimientos');

      setCuentas(Array.isArray(cuentasData) ? cuentasData : []);
      setMovimientos(Array.isArray(movimientosData) ? movimientosData : []);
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

  const transferir = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');

    try {
      const res = await fetch(`${URL_MOVIMIENTOS}/transferencia`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cuentaOrigen: Number(transferencia.cuentaOrigen),
          cuentaDestino: Number(transferencia.cuentaDestino),
          monto: Number(transferencia.monto),
          usuario: transferencia.usuario,
          descripcion: transferencia.descripcion,
        }),
      });
      const data = await leerRespuesta(res);
      if (!res.ok) throw new Error(typeof data === 'string' ? data : 'No se pudo completar la transferencia');
      setMensaje(`Transferencia exitosa. Saldo actualizado: ${data.origen?.saldo ?? 0} / ${data.destino?.saldo ?? 0}`);
      setTransferencia({ ...transferencia, monto: '', descripcion: 'Transferencia entre cuentas' });
      cargarDatos();
    } catch (err) {
      setError(err.message || 'Error en la transferencia');
    }
  };

  const movimientoManualHandler = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');

    try {
      const res = await fetch(`${URL_MOVIMIENTOS}/manual`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cuentaId: Number(movimientoManual.cuentaId),
          tipoMovimiento: movimientoManual.tipoMovimiento,
          monto: Number(movimientoManual.monto),
          usuario: movimientoManual.usuario,
          descripcion: movimientoManual.descripcion,
        }),
      });
      const data = await leerRespuesta(res);
      if (!res.ok) throw new Error(typeof data === 'string' ? data : 'No se pudo completar el movimiento');
      setMensaje(`Movimiento ${movimientoManual.tipoMovimiento.toLowerCase()} registrado. Saldo actual: ${data.cuenta?.saldo ?? 0}`);
      setMovimientoManual({ ...movimientoManual, monto: '', descripcion: 'Ajuste manual' });
      cargarDatos();
    } catch (err) {
      setError(err.message || 'Error en el movimiento manual');
    }
  };

  return (
    <div className="screen-page" style={{ display: 'grid', gap: '20px' }}>
      <div className="screen-card" style={{ padding: '20px' }}>
        <h2 className="screen-title">Movimientos</h2>
        <p className="screen-subtitle">Realiza transferencias y registra ajustes manuales con auditoría de movimientos.</p>

        {mensaje ? <div style={{ background: '#e8f5e9', color: '#2e7d32', padding: '10px', borderRadius: '8px', marginBottom: '12px' }}>{mensaje}</div> : null}
        {error ? <div style={{ background: '#ffebee', color: '#c62828', padding: '10px', borderRadius: '8px', marginBottom: '12px' }}>{error}</div> : null}

        <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
          <form onSubmit={transferir} style={{ border: '1px solid #e5e7eb', padding: '14px', borderRadius: '10px' }}>
            <h3>Transferencia</h3>
            <div style={{ display: 'grid', gap: '10px' }}>
              <SearchableCuentaSelect
                label="Cuenta origen"
                value={transferencia.cuentaOrigen}
                onChange={(valor) => setTransferencia({ ...transferencia, cuentaOrigen: valor })}
                cuentas={cuentas}
                mostrarSaldo
              />
              <SearchableCuentaSelect
                label="Cuenta destino"
                value={transferencia.cuentaDestino}
                onChange={(valor) => setTransferencia({ ...transferencia, cuentaDestino: valor })}
                cuentas={cuentas}
                mostrarSaldo
              />
              <label>
                Monto
                <input type="number" step="0.01" value={transferencia.monto} onChange={(e) => setTransferencia({ ...transferencia, monto: e.target.value })} style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
              </label>
              <label>
                Descripción
                <input type="text" value={transferencia.descripcion} onChange={(e) => setTransferencia({ ...transferencia, descripcion: e.target.value })} style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
              </label>
            </div>
            <button type="submit" style={{ marginTop: '12px', padding: '10px 14px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
              Transferir
            </button>
          </form>

          <form onSubmit={movimientoManualHandler} style={{ border: '1px solid #e5e7eb', padding: '14px', borderRadius: '10px' }}>
            <h3>Débito / crédito manual</h3>
            <div style={{ display: 'grid', gap: '10px' }}>
              <SearchableCuentaSelect
                label="Cuenta"
                value={movimientoManual.cuentaId}
                onChange={(valor) => setMovimientoManual({ ...movimientoManual, cuentaId: valor })}
                cuentas={cuentas}
              />
              <label>
                Tipo
                <select value={movimientoManual.tipoMovimiento} onChange={(e) => setMovimientoManual({ ...movimientoManual, tipoMovimiento: e.target.value })} style={{ width: '100%', padding: '8px', marginTop: '5px' }}>
                  <option value="CREDITO">Crédito</option>
                  <option value="DEBITO">Débito</option>
                </select>
              </label>
              <label>
                Monto
                <input type="number" step="0.01" value={movimientoManual.monto} onChange={(e) => setMovimientoManual({ ...movimientoManual, monto: e.target.value })} style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
              </label>
              <label>
                Descripción
                <input type="text" value={movimientoManual.descripcion} onChange={(e) => setMovimientoManual({ ...movimientoManual, descripcion: e.target.value })} style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
              </label>
            </div>
            <button type="submit" style={{ marginTop: '12px', padding: '10px 14px', background: '#7c3aed', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
              Registrar movimiento
            </button>
          </form>
        </div>
      </div>

      <div className="screen-card" style={{ padding: '20px' }}>
        <h3 className="screen-section-title">Auditoría de movimientos</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f3f4f6' }}>
              <th style={{ padding: '8px', textAlign: 'left' }}>Fecha</th>
              <th style={{ padding: '8px', textAlign: 'left' }}>Tipo</th>
              <th style={{ padding: '8px', textAlign: 'left' }}>Monto</th>
              <th style={{ padding: '8px', textAlign: 'left' }}>Cuentas</th>
              <th style={{ padding: '8px', textAlign: 'left' }}>Usuario</th>
              <th style={{ padding: '8px', textAlign: 'left' }}>Estado</th>
            </tr>
          </thead>
          <tbody>
            {movimientos.map((movimiento) => (
              <tr key={movimiento.idMovimiento}>
                <td style={{ padding: '8px' }}>{movimiento.fechaRegistro}</td>
                <td style={{ padding: '8px' }}>{movimiento.tipoMovimiento}</td>
                <td style={{ padding: '8px' }}>${Number(movimiento.monto || 0).toFixed(2)}</td>
                <td style={{ padding: '8px' }}>{movimiento.numeroCuentaOrigen ?? '-'} {movimiento.numeroCuentaDestino ? `→ ${movimiento.numeroCuentaDestino}` : ''}</td>
                <td style={{ padding: '8px' }}>{movimiento.usuario}</td>
                <td style={{ padding: '8px' }}>{movimiento.estado}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PantallaMovimientos;
