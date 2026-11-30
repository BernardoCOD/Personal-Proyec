// Reglas del juego de hábitos. Funciones puras, con pruebas.

import { lunesDeLaSemana, sumarDias } from './fechas'

export type Atributo = 'disciplina' | 'enfoque' | 'fuerza' | 'energia' | 'mente'
export type TipoHabito = 'diario' | 'semanal' | 'pendiente'
export type Dificultad = 'facil' | 'normal' | 'dificil'

export const ATRIBUTOS: { valor: Atributo; nombre: string; icono: string; ejemplo: string }[] = [
  { valor: 'disciplina', nombre: 'Disciplina', icono: '🛡️', ejemplo: 'Ordenar la cama, levantarte temprano' },
  { valor: 'enfoque', nombre: 'Enfoque', icono: '🎯', ejemplo: 'Estudiar, trabajar en tu proyecto' },
  { valor: 'fuerza', nombre: 'Fuerza', icono: '💪', ejemplo: 'Gym, entrenar, correr' },
  { valor: 'energia', nombre: 'Energía', icono: '⚡', ejemplo: 'Dormir 8 h, tomar 2 L de agua' },
  { valor: 'mente', nombre: 'Mente', icono: '🧠', ejemplo: 'Leer, meditar, escribir tu diario' },
]

export const DIFICULTADES: { valor: Dificultad; nombre: string; xp: number }[] = [
  { valor: 'facil', nombre: 'Fácil', xp: 10 },
  { valor: 'normal', nombre: 'Normal', xp: 20 },
  { valor: 'dificil', nombre: 'Difícil', xp: 30 },
]

export const REGLAS_JUEGO = {
  vidaMaxima: 100,
  vidaPorFalla: 10,
  vidaPorCumplir: 2,
  /** Al quedarse sin vida se pierde esta parte de la XP del nivel actual. */
  xpPerdidaAlCaer: 0.5,
  /** Máximo de días hacia atrás que se revisan (si no entras en mucho tiempo). */
  diasMaximosRevision: 14,
} as const

export function xpPorDificultad(d: Dificultad): number {
  return DIFICULTADES.find((x) => x.valor === d)?.xp ?? 20
}

/** XP necesaria para pasar del nivel `n` al siguiente: 100, 150, 200... */
export function xpParaSubir(nivel: number): number {
  return 100 + 50 * (nivel - 1)
}

export type EstadoJugador = { nivel: number; xp: number; xp_total: number; vida: number }

/** Suma (o resta, si es negativo) XP, subiendo o bajando de nivel cuando corresponde. */
export function sumarXp(e: EstadoJugador, delta: number): EstadoJugador & { subio: number } {
  let { nivel, xp } = e
  const inicial = nivel
  xp += delta
  while (xp >= xpParaSubir(nivel)) {
    xp -= xpParaSubir(nivel)
    nivel++
  }
  while (xp < 0 && nivel > 1) {
    nivel--
    xp += xpParaSubir(nivel)
  }
  return { ...e, nivel, xp: Math.max(0, xp), xp_total: Math.max(0, e.xp_total + delta), subio: nivel - inicial }
}

export function sumarVida(vida: number, delta: number): number {
  return Math.max(0, Math.min(REGLAS_JUEGO.vidaMaxima, vida + delta))
}

/** Aplica fallas: baja vida; si llega a 0, se pierde XP del nivel y la vida se recarga. */
export function aplicarFallas(e: EstadoJugador, fallas: number): EstadoJugador & { cayo: boolean } {
  if (fallas <= 0) return { ...e, cayo: false }
  const vida = e.vida - fallas * REGLAS_JUEGO.vidaPorFalla
  if (vida > 0) return { ...e, vida, cayo: false }
  const perdida = Math.floor(e.xp * REGLAS_JUEGO.xpPerdidaAlCaer)
  return { ...e, xp: e.xp - perdida, xp_total: Math.max(0, e.xp_total - perdida), vida: REGLAS_JUEGO.vidaMaxima, cayo: true }
}

export type HabitoRevision = { id: string; tipo: TipoHabito; meta_semanal: number | null; creado: string; activo: boolean }

/**
 * Cuenta los hábitos no cumplidos entre `desde` y `hasta` (incluidos):
 * - cada día, cada hábito diario existente ese día sin check es 1 falla;
 * - cada semana que termina (domingo) en el rango, cada hábito semanal que
 *   existía al empezar esa semana y no llegó a su meta es 1 falla.
 */
export function contarFallas(habitos: HabitoRevision[], checks: Set<string>, desde: string, hasta: string): { fallas: number; detalle: { fecha: string; habito: string }[] } {
  const detalle: { fecha: string; habito: string }[] = []
  for (let f = desde; f <= hasta; f = sumarDias(f, 1)) {
    for (const h of habitos) {
      if (!h.activo || h.creado > f) continue
      if (h.tipo === 'diario' && !checks.has(`${h.id}|${f}`)) detalle.push({ fecha: f, habito: h.id })
      if (h.tipo === 'semanal' && lunesDeLaSemana(f) === sumarDias(f, -6)) {
        const lunes = sumarDias(f, -6)
        if (h.creado > lunes) continue
        let hechos = 0
        for (let d = lunes; d <= f; d = sumarDias(d, 1)) if (checks.has(`${h.id}|${d}`)) hechos++
        if (hechos < (h.meta_semanal ?? 1)) detalle.push({ fecha: f, habito: h.id })
      }
    }
  }
  return { fallas: detalle.length, detalle }
}

/** Rango de días que faltan revisar: desde el día siguiente a `procesadoHasta` hasta ayer (máx. 14 días). */
export function rangoRevision(procesadoHasta: string | null, hoy: string): { desde: string; hasta: string } | null {
  const ayer = sumarDias(hoy, -1)
  if (!procesadoHasta) return null // jugador nuevo: empieza limpio
  let desde = sumarDias(procesadoHasta, 1)
  const limite = sumarDias(ayer, -(REGLAS_JUEGO.diasMaximosRevision - 1))
  if (desde < limite) desde = limite
  return desde <= ayer ? { desde, hasta: ayer } : null
}

/** Racha de días seguidos cumpliendo un hábito diario (hoy cuenta si ya está hecho). */
export function rachaHabito(id: string, checks: Set<string>, hoy: string): number {
  let f = checks.has(`${id}|${hoy}`) ? hoy : sumarDias(hoy, -1)
  let n = 0
  while (checks.has(`${id}|${f}`)) { n++; f = sumarDias(f, -1) }
  return n
}

/** Checks de la semana (lunes a domingo) de un hábito. */
export function hechosSemana(id: string, checks: Set<string>, hoy: string): number {
  const lunes = lunesDeLaSemana(hoy)
  let n = 0
  for (let i = 0; i < 7; i++) if (checks.has(`${id}|${sumarDias(lunes, i)}`)) n++
  return n
}
