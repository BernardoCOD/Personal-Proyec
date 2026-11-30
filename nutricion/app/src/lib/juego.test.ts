import { describe, expect, it } from 'vitest'
import { aplicarFallas, contarFallas, hechosSemana, rachaHabito, rangoRevision, sumarVida, sumarXp, xpParaSubir, type HabitoRevision } from './juego'

const e = (nivel: number, xp: number, vida = 100) => ({ nivel, xp, xp_total: 1000, vida })

describe('XP y niveles', () => {
  it('XP necesaria por nivel', () => {
    expect([1, 2, 7].map(xpParaSubir)).toEqual([100, 150, 400])
  })
  it('sube de nivel y guarda el sobrante', () => {
    expect(sumarXp(e(1, 90), 20)).toMatchObject({ nivel: 2, xp: 10, subio: 1 })
    expect(sumarXp(e(1, 0), 260)).toMatchObject({ nivel: 3, xp: 10, subio: 2 })
  })
  it('deshacer un check puede bajar de nivel', () => {
    expect(sumarXp(e(2, 5), -20)).toMatchObject({ nivel: 1, xp: 85, subio: -1 })
    expect(sumarXp(e(1, 5), -20)).toMatchObject({ nivel: 1, xp: 0 })
  })
})

describe('vida', () => {
  it('entre 0 y 100', () => {
    expect(sumarVida(99, 2)).toBe(100)
    expect(sumarVida(5, -10)).toBe(0)
  })
  it('fallas bajan vida; al llegar a 0 se pierde la mitad de la XP del nivel y se recarga', () => {
    expect(aplicarFallas(e(3, 80, 50), 2)).toMatchObject({ vida: 30, xp: 80, cayo: false })
    expect(aplicarFallas(e(3, 80, 30), 3)).toMatchObject({ vida: 100, xp: 40, cayo: true })
    expect(aplicarFallas(e(3, 80, 30), 0)).toMatchObject({ vida: 30, cayo: false })
  })
})

describe('revisión de días', () => {
  it('jugador nuevo no recibe penalidades', () => {
    expect(rangoRevision(null, '2026-11-30')).toBeNull()
  })
  it('desde el día siguiente al último revisado hasta ayer', () => {
    expect(rangoRevision('2026-11-27', '2026-11-30')).toEqual({ desde: '2026-11-28', hasta: '2026-11-29' })
    expect(rangoRevision('2026-11-29', '2026-11-30')).toBeNull()
  })
  it('máximo 14 días atrás', () => {
    expect(rangoRevision('2026-10-01', '2026-11-30')).toEqual({ desde: '2026-11-16', hasta: '2026-11-29' })
  })
})

describe('fallas', () => {
  const cama: HabitoRevision = { id: 'cama', tipo: 'diario', meta_semanal: null, creado: '2026-11-20', activo: true }
  const gym: HabitoRevision = { id: 'gym', tipo: 'semanal', meta_semanal: 3, creado: '2026-11-16', activo: true }
  const nuevo: HabitoRevision = { id: 'nuevo', tipo: 'diario', meta_semanal: null, creado: '2026-11-29', activo: true }
  const compra: HabitoRevision = { id: 'compra', tipo: 'pendiente', meta_semanal: null, creado: '2026-11-01', activo: true }
  const checks = new Set(['cama|2026-11-28', 'gym|2026-11-24', 'gym|2026-11-26'])

  it('diarios sin check y semanales bajo la meta (al cerrar la semana)', () => {
    const r = contarFallas([cama, gym, nuevo, compra], checks, '2026-11-28', '2026-11-29')
    // 28: cama hecho. 29 (domingo): cama falta, nuevo falta, gym 2/3 falta.
    expect(r.detalle).toEqual([
      { fecha: '2026-11-29', habito: 'cama' },
      { fecha: '2026-11-29', habito: 'gym' },
      { fecha: '2026-11-29', habito: 'nuevo' },
    ])
  })
  it('no cuenta días antes de crear el hábito ni hábitos pausados', () => {
    expect(contarFallas([nuevo], new Set(), '2026-11-27', '2026-11-28').fallas).toBe(0)
    expect(contarFallas([{ ...cama, activo: false }], new Set(), '2026-11-27', '2026-11-28').fallas).toBe(0)
  })
})

describe('rachas y semana', () => {
  const checks = new Set(['a|2026-11-27', 'a|2026-11-28', 'a|2026-11-29', 'a|2026-11-30', 'b|2026-11-24'])
  it('racha cuenta hoy si ya está hecho; si no, desde ayer', () => {
    expect(rachaHabito('a', checks, '2026-11-30')).toBe(4)
    expect(rachaHabito('a', checks, '2026-12-01')).toBe(4)
    expect(rachaHabito('a', checks, '2026-12-02')).toBe(0)
  })
  it('checks de la semana actual', () => {
    expect(hechosSemana('a', checks, '2026-11-29')).toBe(3)
    expect(hechosSemana('b', checks, '2026-11-30')).toBe(0)
  })
})
