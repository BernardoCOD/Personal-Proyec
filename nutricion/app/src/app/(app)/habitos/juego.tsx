'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Avatar } from '@/componentes/avatar'
import { ATRIBUTOS, xpParaSubir, xpPorDificultad, type TipoHabito } from '@/lib/juego'
import type { Habito, Jugador } from '@/lib/juego-servicio'
import { alternarHabito } from './acciones'

export type HabitoVista = Habito & { hechoHoy: boolean; semana: number; racha: number }

const FILTROS: { valor: 'todos' | TipoHabito; nombre: string }[] = [
  { valor: 'todos', nombre: 'Todos' },
  { valor: 'diario', nombre: 'Diarios' },
  { valor: 'semanal', nombre: 'Semanales' },
  { valor: 'pendiente', nombre: 'Pendientes' },
]
const SECCIONES: { tipo: TipoHabito; nombre: string }[] = [
  { tipo: 'diario', nombre: 'Diarios' },
  { tipo: 'semanal', nombre: 'Semanales' },
  { tipo: 'pendiente', nombre: 'Pendientes' },
]
const atributo = (v: string) => ATRIBUTOS.find((a) => a.valor === v)!

export function Juego({ jugador, nombre, habitos, pausados, eventos }: {
  jugador: Jugador
  nombre: string
  habitos: HabitoVista[]
  pausados: { id: string; nombre: string; icono: string }[]
  eventos: { fallas: number; cayo: boolean } | null
}) {
  const [filtro, setFiltro] = useState<'todos' | TipoHabito>('todos')
  const [aviso, setAviso] = useState<{ texto: string; tipo: 'bien' | 'mal' } | null>(
    eventos ? { tipo: 'mal', texto: eventos.cayo
      ? `💀 Te quedaste sin vida por ${eventos.fallas} hábitos sin cumplir. Perdiste la mitad de tu XP del nivel; tu vida se recargó.`
      : `💔 Tenías ${eventos.fallas} ${eventos.fallas === 1 ? 'hábito pendiente' : 'hábitos pendientes'} de días anteriores: −${eventos.fallas * 10} de vida.` }
      : null,
  )
  const meta = xpParaSubir(jugador.nivel)

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <h1 className="juego text-2xl font-bold">Hábitos</h1>
        <Link href="/habitos/nuevo" className="boton px-3 py-2 text-sm">+ Nuevo</Link>
      </header>

      {/* Tarjeta del jugador */}
      <section className="tarjeta flex items-center gap-3 bg-gradient-to-br from-superficie to-secundario-suave">
        <Link href="/habitos/personaje" aria-label="Ver y editar tu personaje" className="shrink-0 transition active:scale-95">
          <Avatar config={jugador.avatar} nivel={jugador.nivel} tamano={84} />
        </Link>
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
            <span className="truncate font-bold">{nombre}</span>
            <span className="juego rounded-md bg-secundario px-1.5 py-0.5 text-xs text-white">NIV {jugador.nivel}</span>
            <span className="juego text-sm" title="Vida">❤️ {jugador.vida}</span>
          </div>
          <Barra valor={jugador.xp} max={meta} color="var(--secundario)" etiqueta="Experiencia" />
          <div className="juego flex justify-between text-[11px] text-suave">
            <span>✦ {jugador.xp} / {meta} XP</span>
            <span>{meta - jugador.xp} para NIV {jugador.nivel + 1}</span>
          </div>
          <Barra valor={jugador.vida} max={100} color="var(--proteina)" etiqueta="Vida" delgada />
        </div>
      </section>

      {aviso && (
        <p role="status" className={`rounded-xl px-3 py-2 text-sm leading-snug ${aviso.tipo === 'bien' ? 'bg-secundario-suave text-secundario' : 'bg-acento-suave text-acento'}`}>
          {aviso.texto}
        </p>
      )}

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {FILTROS.map((f) => (
          <button key={f.valor} type="button" onClick={() => setFiltro(f.valor)} data-activo={filtro === f.valor} className="chip shrink-0 px-4">
            {f.nombre}
          </button>
        ))}
      </div>

      {habitos.length === 0 && (
        <div className="tarjeta text-center">
          <p className="juego mb-1 text-sm">¡Empieza tu aventura!</p>
          <p className="mb-3 text-sm text-suave">Crea tu primer hábito. Cada vez que lo cumplas ganarás XP y subirás tus atributos.</p>
          <Link href="/habitos/nuevo" className="boton">+ Crear hábito</Link>
        </div>
      )}

      {SECCIONES.filter((s) => filtro === 'todos' || filtro === s.tipo).map((s) => {
        const lista = habitos.filter((h) => h.tipo === s.tipo)
        if (lista.length === 0) return null
        return (
          <section key={s.tipo} className="space-y-2">
            <h2 className="juego text-sm text-suave">{s.nombre} · {lista.length}</h2>
            {lista.map((h) => <TarjetaHabito key={h.id} h={h} onAviso={setAviso} />)}
          </section>
        )
      })}

      {pausados.length > 0 && (
        <details className="text-sm text-suave">
          <summary className="juego cursor-pointer text-xs">En pausa · {pausados.length}</summary>
          <ul className="mt-2 space-y-1">
            {pausados.map((p) => <li key={p.id}><Link href={`/habitos/${p.id}`} className="underline">{p.icono} {p.nombre}</Link></li>)}
          </ul>
        </details>
      )}
    </div>
  )
}

function Barra({ valor, max, color, etiqueta, delgada = false }: { valor: number; max: number; color: string; etiqueta: string; delgada?: boolean }) {
  const pct = max > 0 ? Math.min(100, (valor / max) * 100) : 0
  return (
    <div className={`overflow-hidden rounded-full bg-borde ${delgada ? 'h-1.5' : 'h-2.5'}`} role="progressbar" aria-label={etiqueta}
      aria-valuenow={valor} aria-valuemin={0} aria-valuemax={max}>
      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: color }} />
    </div>
  )
}

function TarjetaHabito({ h, onAviso }: { h: HabitoVista; onAviso: (a: { texto: string; tipo: 'bien' | 'mal' } | null) => void }) {
  const router = useRouter()
  const [pendiente, iniciar] = useTransition()
  // Estado optimista: el check cambia al instante.
  const [hecho, setHecho] = useState(h.hechoHoy)
  const [semana, setSemana] = useState(h.semana)
  const a = atributo(h.atributo)
  const xp = xpPorDificultad(h.dificultad)
  const metaCumplida = h.tipo === 'semanal' && semana >= (h.meta_semanal ?? 1)

  const tocar = () => {
    const marcar = !hecho
    setHecho(marcar)
    if (h.tipo === 'semanal') setSemana((s) => s + (marcar ? 1 : -1))
    iniciar(async () => {
      const r = await alternarHabito(h.id, marcar)
      if (r.error) {
        setHecho(!marcar)
        if (h.tipo === 'semanal') setSemana((s) => s + (marcar ? -1 : 1))
        onAviso({ tipo: 'mal', texto: r.error })
        return
      }
      if (marcar && r.resultado) {
        onAviso({ tipo: 'bien', texto: r.resultado.subio > 0
          ? `🎉 ¡SUBISTE A NIVEL ${r.resultado.nivel}! +${r.resultado.xp} XP · +1 ${a.nombre}`
          : `+${r.resultado.xp} XP · +1 ${a.nombre} ${a.icono}${r.resultado.vida > 0 ? ` · +${r.resultado.vida} ❤️` : ''}` })
      } else onAviso(null)
      router.refresh()
    })
  }

  return (
    <article className={`tarjeta flex items-center gap-3 py-3 transition ${hecho && h.tipo !== 'semanal' ? 'opacity-70' : ''}`}>
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-secundario-suave text-2xl" aria-hidden>{h.icono}</span>
      <Link href={`/habitos/${h.id}`} className="min-w-0 flex-1">
        <p className={`truncate font-semibold ${hecho && h.tipo !== 'semanal' ? 'line-through decoration-2' : ''}`}>{h.nombre}</p>
        <p className="flex flex-wrap items-center gap-x-2 text-xs text-suave">
          <span>{a.icono} {a.nombre}</span>
          {h.hora && <span>🕒 {h.hora}</span>}
          {h.tipo === 'diario' && h.racha > 0 && <span className="text-racha-registro">🔥 {h.racha}</span>}
          {h.tipo === 'semanal' && <span>{h.meta_semanal}× por semana</span>}
        </p>
      </Link>
      <span className="juego shrink-0 rounded-full bg-secundario-suave px-2 py-1 text-xs text-secundario">+{xp}</span>
      <button type="button" onClick={tocar} disabled={pendiente}
        aria-pressed={hecho} aria-label={hecho ? `Desmarcar ${h.nombre}` : `Marcar ${h.nombre} como hecho`}
        className={`juego grid h-12 min-w-12 shrink-0 place-items-center rounded-xl border-2 px-2 text-sm font-bold transition active:scale-90 ${
          hecho || metaCumplida ? 'border-secundario bg-secundario text-white' : 'border-borde text-texto'}`}>
        {h.tipo === 'semanal' ? `${semana}/${h.meta_semanal}` : hecho ? (
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        ) : ''}
      </button>
    </article>
  )
}
