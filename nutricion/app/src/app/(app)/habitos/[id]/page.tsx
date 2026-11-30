import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { datosRegistrados } from '@/lib/datos'
import type { Atributo, Dificultad, TipoHabito } from '@/lib/juego'
import { eliminarHabito, pausarHabito } from '../acciones'
import { FormHabito } from '../formulario'

export const metadata: Metadata = { title: 'Editar hábito' }

export default function EditarHabito({ params }: PageProps<'/habitos/[id]'>) {
  return (
    <Suspense fallback={<p className="text-suave">Cargando…</p>}>
      <Contenido params={params} />
    </Suspense>
  )
}

async function Contenido({ params }: { params: PageProps<'/habitos/[id]'>['params'] }) {
  const [{ id }, { supabase }] = await Promise.all([params, datosRegistrados()])
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound()
  const { data: h } = await supabase.from('habitos').select('id, nombre, icono, tipo, meta_semanal, atributo, dificultad, hora, activo').eq('id', id).maybeSingle()
  if (!h) notFound()
  return (
    <div className="space-y-4">
      <h1 className="juego text-xl font-bold">Editar hábito</h1>
      <FormHabito valores={{
        id: h.id, nombre: h.nombre, icono: h.icono, tipo: h.tipo as TipoHabito, meta_semanal: h.meta_semanal ?? 3,
        atributo: h.atributo as Atributo, dificultad: h.dificultad as Dificultad, hora: h.hora ? String(h.hora).slice(0, 5) : '',
      }} />
      <div className="grid grid-cols-2 gap-2">
        <form action={pausarHabito}>
          <input type="hidden" name="id" value={h.id} />
          <input type="hidden" name="activo" value={String(!h.activo)} />
          <button className="boton-secundario w-full">{h.activo ? '⏸ Pausar' : '▶ Reanudar'}</button>
        </form>
        <form action={eliminarHabito}>
          <input type="hidden" name="id" value={h.id} />
          <button className="boton-secundario w-full text-peligro">Eliminar</button>
        </form>
      </div>
      <p className="text-xs text-suave">Pausar evita perder vida mientras no lo haces (por ejemplo, en vacaciones). Eliminar borra también su historial.</p>
    </div>
  )
}
