import React, { useEffect, useState } from 'react'
import './SelectorSala.css'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '../../firebase/config'

// Colección 1 (consultas): salas_computo -> nombre, bloque, equiposActivos
const SelectorSala = ({ salaSeleccionada, seleccionarSala, actualizar }) => {
  const [salas, setSalas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const getDataAsync = async () => {
      setCargando(true)
      setError('')
      try {
        const querySnapshot = await getDocs(collection(db, 'salas_computo'))

        const lista = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        }))

        setSalas(lista)
      } catch (err) {
        console.error('Error al consultar las salas:', err)
        setError('No se pudieron cargar las salas de cómputo.')
      } finally {
        setCargando(false)
      }
    }

    getDataAsync()
  }, [actualizar])

  return (
    <div className="selector-sala">
      <h2>Seleccione una sala</h2>

      {cargando ? (
        <p className="selector-vacio">Cargando salas...</p>
      ) : error ? (
        <p className="selector-vacio selector-error">{error}</p>
      ) : salas.length === 0 ? (
        <p className="selector-vacio">No hay salas registradas en salas_computo</p>
      ) : (
        <div className="salas-grid">
          {salas.map((sala) => {
            const nombreSala = sala.nombre || sala.nombreSala || sala.id
            const ubicacionSala = sala.bloque || sala.ubicacion || ''

            return (
              <button
                key={sala.id}
                type="button"
                className={
                  salaSeleccionada?.id === sala.id ? 'sala-card activa' : 'sala-card'
                }
                onClick={() => seleccionarSala(sala)}
              >
                <span className="sala-nombre">{nombreSala}</span>
                {ubicacionSala && (
                  <span className="sala-ubicacion">{ubicacionSala}</span>
                )}
                {typeof sala.equiposActivos === 'number' ? (
                  <span className="sala-equipos">
                    {sala.equiposActivos} equipos activos
                  </span>
                ) : sala.capacidad !== undefined ? (
                  <span className="sala-equipos">
                    {sala.capacidad} equipos
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default SelectorSala
