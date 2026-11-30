'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'
import { ATRIBUTOS, DIFICULTADES, type Atributo, type Dificultad, type TipoHabito } from '@/lib/juego'
import { guardarHabito, type EstadoHabito } from './acciones'

const ICONOS = ['⭐', '🛏️', '💧', '🏋️', '🏃', '🚴', '🧘', '📚', '✍️', '💻', '🎯', '🍎', '🥗', '😴', '🦷', '🧹', '🎸', '🙏', '☀️', '📵', '💊', '🚿', '💰', '🌱']

export type ValoresHabito = {
  id?: string
  nombre: string
  icono: string
  tipo: TipoHabito
  meta_semanal: number
  atributo: Atributo
  dificultad: Dificultad
  hora: string
}

export function FormHabito({ valores }: { valores: ValoresHabito }) {
  const [v, setV] = useState(valores)
  const [estado, accion, guardando] = useActionState(guardarHabito, {} as EstadoHabito)
  const cambiar = <K extends keyof ValoresHabito>(k: K, x: ValoresHabito[K]) => setV((o) => ({ ...o, [k]: x }))

  return (
    <form action={accion} className="space-y-4">
      <input type="hidden" name="id" value={v.id ?? ''} />
      <input type="hidden" name="icono" value={v.icono} />
      <input type="hidden" name="tipo" value={v.tipo} />
      <input type="hidden" name="atributo" value={v.atributo} />
      <input type="hidden" name="dificultad" value={v.dificultad} />
      {v.tipo === 'semanal' && <input type="hidden" name="meta_semanal" value={v.meta_semanal} />}

      <section className="tarjeta space-y-3">
        <label className="block">
          <span className="etiqueta">Nombre</span>
          <input name="nombre" className="campo" required maxLength={80} placeholder="Ej.: Ordenar la cama, Ir al gym…"
            value={v.nombre} onChange={(e) => cambiar('nombre', e.target.value)} />
        </label>
        <div>
          <span className="etiqueta">Ícono</span>
          <div className="grid grid-cols-8 gap-1.5">
            {ICONOS.map((i) => (
              <button key={i} type="button" onClick={() => cambiar('icono', i)} aria-label={`Ícono ${i}`} aria-pressed={v.icono === i}
                className={`grid aspect-square place-items-center rounded-lg text-xl ${v.icono === i ? 'bg-secundario-suave ring-2 ring-secundario' : 'bg-fondo'}`}>{i}</button>
            ))}
          </div>
        </div>
      </section>

      <section className="tarjeta space-y-3">
        <div>
          <span className="etiqueta">Tipo</span>
          <div className="grid grid-cols-3 gap-2">
            {([['diario', 'Diario', 'Cada día'], ['semanal', 'Semanal', 'X veces por semana'], ['pendiente', 'Pendiente', 'Una sola vez']] as const).map(([t, n, d]) => (
              <button key={t} type="button" onClick={() => cambiar('tipo', t)} data-activo={v.tipo === t} className="chip flex flex-col items-center rounded-xl py-2">
                <span className="font-medium text-texto">{n}</span><span className="text-[11px]">{d}</span>
              </button>
            ))}
          </div>
        </div>
        {v.tipo === 'semanal' && (
          <div>
            <span className="etiqueta">Meta: {v.meta_semanal} {v.meta_semanal === 1 ? 'vez' : 'veces'} por semana</span>
            <div className="grid grid-cols-7 gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <button key={n} type="button" onClick={() => cambiar('meta_semanal', n)} data-activo={v.meta_semanal === n} className="chip juego px-0">{n}</button>
              ))}
            </div>
          </div>
        )}
        <label className="block">
          <span className="etiqueta">Hora (opcional)</span>
          <input type="time" name="hora" className="campo" value={v.hora} onChange={(e) => cambiar('hora', e.target.value)} />
        </label>
      </section>

      <section className="tarjeta space-y-3">
        <div>
          <span className="etiqueta">¿Qué atributo sube?</span>
          <div className="space-y-1.5">
            {ATRIBUTOS.map((a) => (
              <button key={a.valor} type="button" onClick={() => cambiar('atributo', a.valor)} data-activo={v.atributo === a.valor}
                className="chip flex w-full items-center gap-2 rounded-xl text-left">
                <span className="text-lg">{a.icono}</span>
                <span className="font-medium text-texto">{a.nombre}</span>
                <span className="ml-auto truncate text-xs">{a.ejemplo}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="etiqueta">Dificultad</span>
          <div className="grid grid-cols-3 gap-2">
            {DIFICULTADES.map((d) => (
              <button key={d.valor} type="button" onClick={() => cambiar('dificultad', d.valor)} data-activo={v.dificultad === d.valor} className="chip flex flex-col items-center rounded-xl py-2">
                <span className="font-medium text-texto">{d.nombre}</span><span className="juego text-[11px]">+{d.xp} XP</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {estado.error && <p role="alert" className="text-sm text-peligro">{estado.error}</p>}
      <div className="flex gap-2">
        <Link href="/habitos" className="boton-secundario flex-1">Cancelar</Link>
        <button className="boton flex-[2]" disabled={guardando || !v.nombre.trim()}>{guardando ? 'Guardando…' : v.id ? 'Guardar cambios' : 'Crear hábito'}</button>
      </div>
    </form>
  )
}
