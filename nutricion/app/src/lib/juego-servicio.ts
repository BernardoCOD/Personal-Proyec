import 'server-only'
import type { SupabaseClient } from '@supabase/supabase-js'
import { leerAvatar, type ConfigAvatar } from './avatar'
import { fechaEnZona, sumarDias } from './fechas'
import {
  aplicarFallas, contarFallas, REGLAS_JUEGO, rangoRevision, sumarVida, sumarXp, xpPorDificultad,
  type Atributo, type Dificultad, type HabitoRevision, type TipoHabito,
} from './juego'
import { ErrorUsuario, type Ctx } from './servicio'

export type Jugador = {
  nivel: number; xp: number; xp_total: number; vida: number
  disciplina: number; enfoque: number; fuerza: number; energia: number; mente: number
  avatar: ConfigAvatar; procesado_hasta: string | null
}

export type Habito = {
  id: string; nombre: string; icono: string; tipo: TipoHabito; meta_semanal: number | null
  atributo: Atributo; dificultad: Dificultad; hora: string | null; activo: boolean
  completado_en: string | null; creado: string
}

const COLUMNAS_JUGADOR = 'nivel, xp, xp_total, vida, disciplina, enfoque, fuerza, energia, mente, avatar, procesado_hasta'
const COLUMNAS_HABITO = 'id, nombre, icono, tipo, meta_semanal, atributo, dificultad, hora, activo, completado_en, created_at'

function aJugador(d: Record<string, unknown>): Jugador {
  const nivel = Number(d.nivel)
  return {
    nivel, xp: Number(d.xp), xp_total: Number(d.xp_total), vida: Number(d.vida),
    disciplina: Number(d.disciplina), enfoque: Number(d.enfoque), fuerza: Number(d.fuerza), energia: Number(d.energia), mente: Number(d.mente),
    avatar: leerAvatar(d.avatar, nivel), procesado_hasta: (d.procesado_hasta as string | null) ?? null,
  }
}

/** Carga el personaje (lo crea la primera vez), los hábitos y los checks recientes, y aplica las fallas pendientes. */
export async function cargarJuego({ supabase, usuarioId, zona }: Ctx, hoy: string) {
  let { data: fila } = await supabase.from('jugadores').select(COLUMNAS_JUGADOR).eq('usuario_id', usuarioId).maybeSingle()
  if (!fila) {
    const r = await supabase.from('jugadores').insert({ usuario_id: usuarioId, procesado_hasta: sumarDias(hoy, -1) }).select(COLUMNAS_JUGADOR).single()
    if (r.error) throw new Error(r.error.message)
    fila = r.data
  }
  let jugador = aJugador(fila)

  const [habitosR, checksR] = await Promise.all([
    supabase.from('habitos').select(COLUMNAS_HABITO).order('hora', { ascending: true, nullsFirst: false }).order('created_at'),
    supabase.from('habito_registros').select('habito_id, fecha').gte('fecha', sumarDias(hoy, -REGLAS_JUEGO.diasMaximosRevision - 7)),
  ])
  if (habitosR.error) throw new Error(habitosR.error.message)
  const habitos: Habito[] = (habitosR.data ?? []).map((h) => ({
    id: h.id, nombre: h.nombre, icono: h.icono, tipo: h.tipo as TipoHabito, meta_semanal: h.meta_semanal,
    atributo: h.atributo as Atributo, dificultad: h.dificultad as Dificultad, hora: h.hora ? String(h.hora).slice(0, 5) : null,
    activo: h.activo, completado_en: h.completado_en, creado: fechaEnZona(new Date(h.created_at), zona),
  }))
  const checks = new Set((checksR.data ?? []).map((c) => `${c.habito_id}|${c.fecha}`))

  // Fallas de los días que aún no se revisaron (solo una vez por día).
  let eventos: { fallas: number; cayo: boolean; desde: string; hasta: string } | null = null
  const rango = rangoRevision(jugador.procesado_hasta, hoy)
  if (rango) {
    const revision: HabitoRevision[] = habitos.map((h) => ({ id: h.id, tipo: h.tipo, meta_semanal: h.meta_semanal, creado: h.creado, activo: h.activo }))
    const { fallas } = contarFallas(revision, checks, rango.desde, rango.hasta)
    const nuevo = aplicarFallas(jugador, fallas)
    // El filtro por procesado_hasta evita aplicar dos veces si se abren dos pestañas a la vez.
    const { data: ok } = await supabase.from('jugadores')
      .update({ vida: nuevo.vida, xp: nuevo.xp, xp_total: nuevo.xp_total, procesado_hasta: rango.hasta })
      .eq('usuario_id', usuarioId).eq('procesado_hasta', jugador.procesado_hasta!).select('usuario_id')
    if (ok?.length) {
      jugador = { ...jugador, vida: nuevo.vida, xp: nuevo.xp, xp_total: nuevo.xp_total, procesado_hasta: rango.hasta }
      if (fallas > 0) eventos = { fallas, cayo: nuevo.cayo, ...rango }
    }
  }
  return { jugador, habitos, checks, eventos }
}

export type ResultadoCheck = { xp: number; atributo: Atributo; puntos: number; vida: number; subio: number; nivel: number }

async function leerJugador(supabase: SupabaseClient, usuarioId: string) {
  const { data } = await supabase.from('jugadores').select(COLUMNAS_JUGADOR).eq('usuario_id', usuarioId).maybeSingle()
  if (!data) throw new ErrorUsuario('Abre la sección Hábitos para crear tu personaje.')
  return aJugador(data)
}

/** Marca (o desmarca) un hábito hoy y aplica la recompensa (o la quita). */
export async function cambiarCheck(ctx: Ctx, habitoId: string, hoy: string, marcar: boolean): Promise<ResultadoCheck | null> {
  const { supabase, usuarioId } = ctx
  const { data: h } = await supabase.from('habitos').select('id, tipo, atributo, dificultad, completado_en, activo').eq('id', habitoId).maybeSingle()
  if (!h) throw new ErrorUsuario('Ese hábito ya no existe.')

  if (marcar) {
    const { error } = await supabase.from('habito_registros').insert({ habito_id: habitoId, usuario_id: usuarioId, fecha: hoy })
    if (error?.code === '23505') return null // ya estaba marcado hoy
    if (error) throw new ErrorUsuario(`No se pudo marcar: ${error.message}`)
    if (h.tipo === 'pendiente') await supabase.from('habitos').update({ completado_en: hoy }).eq('id', habitoId)
  } else {
    const { data: borrado } = await supabase.from('habito_registros').delete().eq('habito_id', habitoId).eq('fecha', hoy).select('id')
    if (!borrado?.length) return null // no estaba marcado hoy
    if (h.tipo === 'pendiente') await supabase.from('habitos').update({ completado_en: null }).eq('id', habitoId)
  }

  const signo = marcar ? 1 : -1
  const j = await leerJugador(supabase, usuarioId)
  const xp = xpPorDificultad(h.dificultad as Dificultad) * signo
  const conXp = sumarXp(j, xp)
  const atributo = h.atributo as Atributo
  const vida = sumarVida(j.vida, REGLAS_JUEGO.vidaPorCumplir * signo)
  const { error } = await supabase.from('jugadores').update({
    nivel: conXp.nivel, xp: conXp.xp, xp_total: conXp.xp_total, vida,
    [atributo]: Math.max(0, j[atributo] + signo),
  }).eq('usuario_id', usuarioId)
  if (error) throw new ErrorUsuario(`No se pudo actualizar tu personaje: ${error.message}`)
  return { xp, atributo, puntos: signo, vida: vida - j.vida, subio: conXp.subio, nivel: conXp.nivel }
}
