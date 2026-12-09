import React, { useEffect, useState } from 'react'
import './ListaIncidencias.css'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '../../firebase/config'

const ListaIncidencias = ({ sala, actualizar }) => {
  const [data, setData] = useState([])
  const [filtro, setFiltro] = useState('Todas')
  const [cargando, setCargando] = useState(false)

  const salaNombre = sala?.nombre || sala?.nombreSala || sala?.id || ''

  useEffect(() => {
    const getDataAsync = async () => {
      setCargando(true)
      try {
        // Si hay sala seleccionada se filtran sus reportes, si no se traen todos
        const consulta = salaNombre
          ? query(collection(db, 'reportes_fallas'), where('sala', '==', salaNombre))
          : collection(db, 'reportes_fallas')

        const querySnapshot = await getDocs(consulta)

        const reportes = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        }))

        setData(reportes)
      } catch (error) {
        console.error('Error al consultar reportes_fallas:', error)
      } finally {
        setCargando(false)
      }
    }

    getDataAsync()
  }, [salaNombre, actualizar])

  const contar = (p) => data.filter((r) => r.prioridad === p).length
  const visibles = filtro === 'Todas' ? data : data.filter((r) => r.prioridad === filtro)

  return (
    <div className="lista-incidencias">
      <div className="lista-encabezado">
        <h2>
          Fallas reportadas {salaNombre ? `en ${salaNombre}` : '(todas las salas)'}
        </h2>

        <div className="filtros">
          {['Todas', 'Alta', 'Media', 'Baja'].map((f) => (
            <button
              key={f}
              type="button"
              className={filtro === f ? 'filtro activo' : 'filtro'}
              onClick={() => setFiltro(f)}
            >
              {f} ({f === 'Todas' ? data.length : contar(f)})
            </button>
          ))}
        </div>
      </div>

      <div className="tabla-scroll">
        <table>
          <thead>
            <tr>
              <th>Sala</th>
              <th>N° equipo</th>
              <th>Descripción de la falla</th>
              <th>Reportado por</th>
              <th>Prioridad</th>
            </tr>
          </thead>

          <tbody>
            {cargando ? (
              <tr>
                <td colSpan="5" className="vacio">Cargando...</td>
              </tr>
            ) : visibles.length > 0 ? (
              visibles.map((r) => (
                <tr key={r.id}>
                  <td>{r.sala}</td>
                  <td>{r.numEquipo}</td>
                  <td className="descripcion">{r.descripcionFalla}</td>
                  <td>{r.reportadoPor || '—'}</td>
                  <td>
                    <span className={`chip ${r.prioridad?.toLowerCase()}`}>
                      {r.prioridad}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="vacio">No hay fallas reportadas</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="total">Total de reportes: {visibles.length}</p>
    </div>
  )
}

export default ListaIncidencias
