import { useState, useEffect } from 'react';

function PantallaClientes() {
    const [clientes, setClientes] = useState([]);
    const [nombreCliente, setNombreCliente] = useState('');
    const [identidadCliente, setIdentidadCliente] = useState('');
    const [estadoCliente, setEstadoCliente] = useState('');
    const [idEditar, setIdEditar] = useState(null);

    const URL_API = 'http://localhost:8081/api/Clientes';

    const traerClientes = () => {
        fetch(URL_API)
            .then(res => res.json())
            .then(data => setClientes(data))
            .catch(err => console.error("Error al leer usuarios:", err));
    };
    useEffect(() => {
        traerClientes();
    }, []);

    const prepararEdicion = (cliente) => {
        setNombreCliente(cliente.nombreCliente);
        setIdentidadCliente(cliente.identidadCliente);
        setEstadoCliente(cliente.estadoCliente);
        setIdEditar(cliente.idCliente);
    }

    const limpiarFormulario = () => {
        setNombreCliente('');
        setIdentidadCliente('');
        setEstadoCliente('');
        setIdEditar(null);
    }

  const manejarEnvioFormulario = (e) => {
    e.preventDefault();
    if (!nombreCliente || !identidadCliente || !estadoCliente) return alert("Por favor llena todos los campos");
    const datosCliente = { nombreCliente, identidadCliente, estadoCliente };

    if (idEditar === null) {
      fetch(URL_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datosCliente)
      })
        .then(res => res.json())
        .then(nuevoUsuario => {
          setUsuarios([...usuarios, nuevoUsuario]);
          limpiarFormulario();
        });
    } else {
      fetch(`${URL_API}/${idEditar}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datosCliente)
      })
        .then(res => res.json())
        .then(usuarioActualizado => {
          const listaModificada = usuarios.map(u => u.id === idEditar ? usuarioActualizado : u);
          setUsuarios(listaModificada);
          limpiarFormulario();
        });
    }
  };

    return (
        <div style={{ padding: '20px' }}>
            <h2>gestion de clientes</h2>
            <div>
                <form onSubmit={manejarEnvioFormulario}>
                    <h3>{idEditar ? 'Modificar Cliente' : 'Crear Cliente'}</h3>
                    <div style={{ marginBottom: '10px' }}>
                        <label>Nombre Cliente: </label>
                        <input type="text" id="nombreCliente" value={nombreCliente} onChange={(e) => setNombre(e.target.value)} style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
                    </div>
                    <div style={{ marginBottom: '15px' }}>
                        <label>Identidad Cliente: </label>
                        <input type="text" id="identidadCliente" value={identidadCliente} onChange={(e) => setCorreo(e.target.value)} style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
                    </div>
                    <div style={{ marginBottom: '15px' }}>
                        <label>Estado Cliente: </label>
                        <select name="estado" id="estado">
                            <option value="">seleccione el estado del cliente</option>
                            <option value="activo">Activo</option>
                            <option value="inactivo">inactivo</option>
                        </select>
                    </div>
                    <button type="submit" style={{ padding: '10px 15px', background: idEditar ? '#ffc107' : '#28a745', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '10px' }}>
                        {idEditar ? 'Actualizar' : 'Guardar'}
                    </button>
                    {idEditar && <button type="button" onClick={limpiarFormulario} style={{ padding: '10px 15px', background: '#6c757d', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancelar</button>}
                </form>

                <h3>Clientes registrados</h3>
                <table>
                    <thead>
                        <tr>
                            <th>ID Cliente</th>
                            <th>Nombre Cliente</th>
                            <th>Numero Identidad</th>
                            <th>Estado Cliente</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {

                            clientes.map(cliente => (
                                <tr>
                                    <td>{cliente.idCliente}</td>
                                    <td>{cliente.nombreCliente}</td>
                                    <td>{cliente.identidadCliente}</td>
                                    <td>{cliente.estadoCliente}</td>
                                    <td>
                                        <button onClick={() => prepararEdicion(cliente)} style={{ padding: '5px 10px', background: '#007bff', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Editar Cliente</button>
                                    </td>
                                </tr>
                            ))
                        }
                    </tbody>
                </table>
            </div>
        </div>
    );
}




export default PantallaClientes;