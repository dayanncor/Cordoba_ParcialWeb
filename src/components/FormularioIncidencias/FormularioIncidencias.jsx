import React, { useState } from 'react'
import './FormularioIncidencias.css'
import { addDoc, collection, doc, increment, updateDoc } from 'firebase/firestore'
import { db } from '../../firebase/config'

// Colección 2 (escritura): reportes_fallas -> sala, numEquipo, descripcionFalla, reportadoPor, prioridad
const FormularioIncidencias = ({ sala, actualizar }) => {
  const [numEquipo, setNumEquipo] = useState('')
  const [descripcionFalla, setDescripcionFalla] = useState('')
  const [reportadoPor, setReportadoPor] = useState('')
  const [prioridad, setPrioridad] = useState('')
  const [guardando, setGuardando] = useState(false)

  const limpiarFormulario = () => {
    setNumEquipo('')
    setDescripcionFalla('')
    setReportadoPor('')
    setPrioridad('')
  }

  const getSalaNombre = (s) => s?.nombre || s?.nombreSala || s?.id || ''

  const formatSalaResumen = (s) => {
    const nombre = getSalaNombre(s)
    const ubicacion = s.bloque || s.ubicacion
    const equipos =
      typeof s.equiposActivos === 'number'
        ? ` (${s.equiposActivos} equipos activos)`
        : ''
    return ubicacion ? `${nombre} - ${ubicacion}${equipos}` : `${nombre}${equipos}`
  }

  const guardarReporte = async (e) => {
    e.preventDefault()

    if (!sala) {
      alert('Primero seleccione una sala')
      return
    }

    if (typeof sala.equiposActivos === 'number' && sala.equiposActivos <= 0) {
      alert('Esta sala no tiene equipos activos disponibles')
      return
    }

    setGuardando(true)

    try {
      const salaNombre = getSalaNombre(sala)

      await addDoc(collection(db, 'reportes_fallas'), {
        salaId: sala.id,
        sala: salaNombre,
        numEquipo: Number(numEquipo),
        descripcionFalla: descripcionFalla.trim(),
        reportadoPor: reportadoPor.trim(),
        prioridad,
        fechaReporte: new Date().toISOString()
      })

      if (typeof sala.equiposActivos === 'number') {
        try {
          await updateDoc(doc(db, 'salas_computo', sala.id), {
            equiposActivos: increment(-1)
          })
        } catch (updateErr) {
          console.warn('No se pudo actualizar equiposActivos en salas_computo:', updateErr)
        }
      }

      alert('Falla reportada correctamente en reportes_fallas.')
      limpiarFormulario()
      actualizar()
    } catch (error) {
      console.error('Error al guardar el reporte:', error)
      alert('No se pudo registrar el reporte')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="formulario-incidencia">
      <h2>
        Reporte de fallas
        {sala && <span className="sala-badge">{getSalaNombre(sala)}</span>}
      </h2>

      {!sala ? (
        <p className="aviso">Seleccione una sala para reportar una falla.</p>
      ) : (
        <form onSubmit={guardarReporte}>
          <label>Sala</label>
          <input
            type="text"
            value={formatSalaResumen(sala)}
            readOnly
          />

          <label>Número de equipo</label>
          <input
            type="number"
            min="1"
            value={numEquipo}
            onChange={(e) => setNumEquipo(e.target.value)}
            placeholder="Ej: 5"
            required
          />

          <label>Descripción de la falla</label>
          <textarea
            value={descripcionFalla}
            onChange={(e) => setDescripcionFalla(e.target.value)}
            placeholder="Ej: el computador no enciende, el proyector no da imagen..."
            rows="4"
            required
          />

          <label>Reportado por</label>
          <input
            type="text"
            value={reportadoPor}
            onChange={(e) => setReportadoPor(e.target.value)}
            placeholder="Nombre del estudiante o docente"
            required
          />

          <label>Prioridad</label>
          <div className="prioridades">
            {['Baja', 'Media', 'Alta'].map((p) => (
              <label key={p} className={`prioridad ${p.toLowerCase()}`}>
                <input
                  type="radio"
                  name="prioridad"
                  value={p}
                  checked={prioridad === p}
                  onChange={(e) => setPrioridad(e.target.value)}
                  required
                />
                {p}
              </label>
            ))}
          </div>

          <button type="submit" disabled={guardando}>
            {guardando ? 'Guardando...' : 'Reportar falla'}
          </button>
        </form>
      )}
    </div>
  )
}

export default FormularioIncidencias
