import type { Metadata } from 'next'
import { FormHabito } from '../formulario'

export const metadata: Metadata = { title: 'Nuevo hábito' }

export default function NuevoHabito() {
  return (
    <>
      <h1 className="juego mb-4 text-xl font-bold">Nuevo hábito</h1>
      <FormHabito valores={{ nombre: '', icono: '⭐', tipo: 'diario', meta_semanal: 3, atributo: 'disciplina', dificultad: 'normal', hora: '' }} />
    </>
  )
}
