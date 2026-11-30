import type { Metadata } from 'next'
import { Suspense } from 'react'
import { datosRegistrados } from '@/lib/datos'
import { hechosSemana, rachaHabito } from '@/lib/juego'
import { cargarJuego } from '@/lib/juego-servicio'
import { Juego, type HabitoVista } from './juego'

export const metadata: Metadata = { title: 'Hábitos' }

export default function PaginaHabitos() {
  return (
    <Suspense fallback={<div className="tarjeta h-40 animate-pulse" />}>
      <Contenido />
    </Suspense>
  )
}

async function Contenido() {
  const ctx = await datosRegistrados()
  const { jugador, habitos, checks, eventos } = await cargarJuego(ctx, ctx.hoy)
  const vista: HabitoVista[] = habitos
    // Los pendientes completados antes de hoy ya no se muestran.
    .filter((h) => h.activo && !(h.tipo === 'pendiente' && h.completado_en && h.completado_en < ctx.hoy))
    .map((h) => ({
      ...h,
      hechoHoy: checks.has(`${h.id}|${ctx.hoy}`),
      semana: h.tipo === 'semanal' ? hechosSemana(h.id, checks, ctx.hoy) : 0,
      racha: h.tipo === 'diario' ? rachaHabito(h.id, checks, ctx.hoy) : 0,
    }))
  const pausados = habitos.filter((h) => !h.activo).map((h) => ({ id: h.id, nombre: h.nombre, icono: h.icono }))
  return <Juego jugador={jugador} nombre={ctx.perfil.nombre ?? 'Jugador'} habitos={vista} pausados={pausados} eventos={eventos} />
}
