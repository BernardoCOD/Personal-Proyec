// Opciones del avatar, desbloqueos por nivel y composición de las capas.

import { ACCESORIOS, BASE, PEINADOS } from './avatar-pixeles'

export type Peinado = keyof typeof PEINADOS
export type Accesorio = keyof typeof ACCESORIOS | 'ninguno'

export type ConfigAvatar = {
  piel: number
  peinado: Peinado
  pelo: number
  ropa: number
  accesorio: Accesorio
}

export type Opcion<T> = { valor: T; nombre: string; nivel: number; color?: string }

export const PIELES: Opcion<number>[] = [
  { valor: 0, nombre: 'Clara', nivel: 1, color: '#f2d3b3' },
  { valor: 1, nombre: 'Media clara', nivel: 1, color: '#e0ac7e' },
  { valor: 2, nombre: 'Trigueña', nivel: 1, color: '#c68642' },
  { valor: 3, nombre: 'Morena', nivel: 1, color: '#8d5524' },
  { valor: 4, nombre: 'Oscura', nivel: 1, color: '#5c3a21' },
]

export const PEINADOS_OPC: Opcion<Peinado>[] = [
  { valor: 'corto', nombre: 'Corto', nivel: 1 },
  { valor: 'rapado', nombre: 'Rapado', nivel: 1 },
  { valor: 'rizado', nombre: 'Rizado', nivel: 1 },
  { valor: 'largo', nombre: 'Largo', nivel: 1 },
  { valor: 'mono', nombre: 'Moño', nivel: 1 },
]

export const PELOS: Opcion<number>[] = [
  { valor: 0, nombre: 'Negro', nivel: 1, color: '#2b2540' },
  { valor: 1, nombre: 'Castaño', nivel: 1, color: '#5a3825' },
  { valor: 2, nombre: 'Rubio', nivel: 1, color: '#d9a441' },
  { valor: 3, nombre: 'Rojizo', nivel: 1, color: '#b5432b' },
  { valor: 4, nombre: 'Violeta', nivel: 5, color: '#7a5af5' },
  { valor: 5, nombre: 'Blanco', nivel: 8, color: '#e8e6f0' },
]

export const ROPAS: Opcion<number>[] = [
  { valor: 0, nombre: 'Naranja', nivel: 1, color: '#d94c18' },
  { valor: 1, nombre: 'Negro', nivel: 1, color: '#26222f' },
  { valor: 2, nombre: 'Azul', nivel: 1, color: '#2f86c9' },
  { valor: 3, nombre: 'Violeta', nivel: 3, color: '#6d5bd0' },
  { valor: 4, nombre: 'Rosa', nivel: 6, color: '#d6336c' },
  { valor: 5, nombre: 'Dorado', nivel: 12, color: '#d9a441' },
]

export const ACCESORIOS_OPC: Opcion<Accesorio>[] = [
  { valor: 'ninguno', nombre: 'Ninguno', nivel: 1 },
  { valor: 'audifonos', nombre: 'Audífonos', nivel: 2 },
  { valor: 'gorra', nombre: 'Gorra', nivel: 3 },
  { valor: 'lentes', nombre: 'Lentes', nivel: 4 },
  { valor: 'corona', nombre: 'Corona', nivel: 10 },
]

export const AVATAR_INICIAL: ConfigAvatar = { piel: 2, peinado: 'corto', pelo: 0, ropa: 0, accesorio: 'ninguno' }

/** Marco según el nivel: bronce, plata, oro y violeta (leyenda). */
export function marcoNivel(nivel: number): { nombre: string; color: string } {
  if (nivel >= 20) return { nombre: 'Leyenda', color: '#8b7cf0' }
  if (nivel >= 10) return { nombre: 'Oro', color: '#f2c14e' }
  if (nivel >= 5) return { nombre: 'Plata', color: '#b8c2d6' }
  return { nombre: 'Bronce', color: '#c07a45' }
}

/** Lee la configuración guardada; lo que falte o no se haya desbloqueado vuelve al valor inicial. */
export function leerAvatar(datos: unknown, nivel: number): ConfigAvatar {
  const d = (datos && typeof datos === 'object' ? datos : {}) as Partial<ConfigAvatar>
  const elegir = <T>(lista: Opcion<T>[], v: T | undefined, inicial: T): T => {
    const o = lista.find((x) => x.valor === v)
    return o && o.nivel <= nivel ? o.valor : inicial
  }
  return {
    piel: elegir(PIELES, d.piel, AVATAR_INICIAL.piel),
    peinado: elegir(PEINADOS_OPC, d.peinado, AVATAR_INICIAL.peinado),
    pelo: elegir(PELOS, d.pelo, AVATAR_INICIAL.pelo),
    ropa: elegir(ROPAS, d.ropa, AVATAR_INICIAL.ropa),
    accesorio: elegir(ACCESORIOS_OPC, d.accesorio, AVATAR_INICIAL.accesorio),
  }
}

function oscurecer(hex: string, f = 0.78): string {
  const n = parseInt(hex.slice(1), 16)
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * f))
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`
}

const COLOR_ACCESORIO: Record<Exclude<Accesorio, 'ninguno'>, { A: string; a: string }> = {
  audifonos: { A: '#8b7cf0', a: '#5b4a8f' },
  gorra: { A: '#d94c18', a: '#8f300c' },
  lentes: { A: '#1d1830', a: '#1d1830' },
  corona: { A: '#f2c14e', a: '#b98a22' },
}

/** Píxeles del avatar (x, y, color), capa sobre capa. */
export function pixelesAvatar(c: ConfigAvatar): { x: number; y: number; color: string }[] {
  const piel = PIELES[c.piel]?.color ?? PIELES[2].color!
  const pelo = PELOS[c.pelo]?.color ?? PELOS[0].color!
  const ropa = ROPAS[c.ropa]?.color ?? ROPAS[0].color!
  const colores: Record<string, string> = {
    S: piel, s: oscurecer(piel), E: '#1d1830', M: oscurecer(piel, 0.55),
    C: ropa, c: oscurecer(ropa), H: pelo, h: oscurecer(pelo, 0.7), W: '#ffffff', R: '#d6336c',
  }
  const capas: (readonly string[])[] = [BASE, PEINADOS[c.peinado]]
  if (c.accesorio !== 'ninguno') {
    Object.assign(colores, COLOR_ACCESORIO[c.accesorio])
    capas.push(ACCESORIOS[c.accesorio])
  }
  const grilla: string[][] = Array.from({ length: 24 }, () => Array(24).fill('.'))
  for (const capa of capas) capa.forEach((fila, y) => [...fila].forEach((ch, x) => { if (ch !== '.') grilla[y][x] = ch }))
  const out: { x: number; y: number; color: string }[] = []
  grilla.forEach((fila, y) => fila.forEach((ch, x) => { if (ch !== '.' && colores[ch]) out.push({ x, y, color: colores[ch] }) }))
  return out
}
