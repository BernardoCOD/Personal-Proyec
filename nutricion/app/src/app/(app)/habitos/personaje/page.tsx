import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { datosRegistrados } from '@/lib/datos'
import { ATRIBUTOS, xpParaSubir } from '@/lib/juego'
import { cargarJuego } from '@/lib/juego-servicio'
import { marcoNivel } from '@/lib/avatar'
import { EditorAvatar } from './editor'

export const metadata: Metadata = { title: 'Mi personaje' }

/** Cada 10 puntos de un atributo es un nivel de ese atributo. */
const PUNTOS_POR_NIVEL = 10

export default function PaginaPersonaje() {
  return (
    <Suspense fallback={<div className="tarjeta h-64 animate-pulse" />}>
      <Contenido />
    </Suspense>
  )
}

async function Contenido() {
  const ctx = await datosRegistrados()
  const { jugador } = await cargarJuego(ctx, ctx.hoy)
  const marco = marcoNivel(jugador.nivel)
  return (
    <div className="space-y-4">
      <Link href="/habitos" className="text-sm text-acento">‹ Hábitos</Link>
      <EditorAvatar inicial={jugador.avatar} nivel={jugador.nivel} nombre={ctx.perfil.nombre ?? 'Jugador'}
        resumen={`NIV ${jugador.nivel} · ${jugador.xp}/${xpParaSubir(jugador.nivel)} XP · marco ${marco.nombre}`} />

      <section className="tarjeta">
        <h2 className="juego mb-3 font-bold">Atributos</h2>
        <ul className="space-y-3">
          {ATRIBUTOS.map((a) => {
            const puntos = jugador[a.valor]
            const nivel = 1 + Math.floor(puntos / PUNTOS_POR_NIVEL)
            const avance = puntos % PUNTOS_POR_NIVEL
            return (
              <li key={a.valor}>
                <div className="mb-1 flex items-baseline justify-between text-sm">
                  <span><span aria-hidden>{a.icono}</span> {a.nombre}</span>
                  <span className="juego text-xs text-suave">NIV {nivel} · {puntos} pts</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label={`${a.nombre}: ${avance} de ${PUNTOS_POR_NIVEL} para el siguiente nivel`}
                  aria-valuenow={avance} aria-valuemin={0} aria-valuemax={PUNTOS_POR_NIVEL}>
                  <div className="h-full rounded-full bg-secundario" style={{ width: `${(avance / PUNTOS_POR_NIVEL) * 100}%` }} />
                </div>
              </li>
            )
          })}
        </ul>
        <p className="mt-3 text-xs text-suave">Cada hábito cumplido suma 1 punto a su atributo. Cada {PUNTOS_POR_NIVEL} puntos, ese atributo sube de nivel.</p>
      </section>

      <section className="tarjeta text-sm">
        <h2 className="juego mb-1 font-bold">❤️ Vida: {jugador.vida} / 100</h2>
        <p className="text-suave">Cada hábito diario sin cumplir (o meta semanal no alcanzada) baja 10 de vida; cumplir uno te devuelve 2. Si llegas a 0, pierdes la mitad de tu XP del nivel y la vida se recarga.</p>
      </section>
    </div>
  )
}
