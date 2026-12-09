import React, { useState } from 'react'
import './App.css'
import SelectorSala from './components/SelectorSala/SelectorSala.jsx'
import FormularioIncidencias from './components/FormularioIncidencias/FormularioIncidencias.jsx'
import ListaIncidencias from './components/ListaIncidencias/ListaIncidencias.jsx'

const App = () => {
  const [salaSeleccionada, setSalaSeleccionada] = useState(null)
  const [actualizar, setActualizar] = useState(0)

  const recargarDatos = () => {
    setActualizar((prev) => prev + 1)
  }

  // Al reportar una falla se actualiza la vista del selector y la tabla de incidencias
  const alReportar = () => {
    if (salaSeleccionada && typeof salaSeleccionada.equiposActivos === 'number') {
      setSalaSeleccionada((prev) =>
        prev
          ? { ...prev, equiposActivos: Math.max(0, prev.equiposActivos - 1) }
          : null
      )
    }
    recargarDatos()
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Reporte de daños en salas de sistemas</h1>
        <p>
          Estudiantes y docentes reportan fallas de computadores o proyectores
          para que soporte técnico las atienda.
        </p>
      </header>

      <main className="app-main">
        <div className="columna-izquierda">
          <SelectorSala
            salaSeleccionada={salaSeleccionada}
            seleccionarSala={setSalaSeleccionada}
            actualizar={actualizar}
          />

          {salaSeleccionada && (
            <button
              type="button"
              className="ver-todas"
              onClick={() => setSalaSeleccionada(null)}
            >
              Ver fallas de todas las salas
            </button>
          )}
        </div>

        <FormularioIncidencias
          sala={salaSeleccionada}
          actualizar={alReportar}
        />
      </main>

      <section className="app-lista">
        <ListaIncidencias
          sala={salaSeleccionada}
          actualizar={actualizar}
        />
      </section>
    </div>
  )
}

export default App
