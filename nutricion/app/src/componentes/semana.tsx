'use client'

import Link, { useLinkStatus } from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Llama } from './racha'
import { esFechaValida, fechaLarga, lunesDeLaSemana, sumarDias } from '@/lib/fechas'
import type { EstadoDia } from '@/lib/racha'

const LETRAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
const PUNTO: Record<EstadoDia, string> = { cumplido: 'bg-racha-cumplido', registrado: 'bg-racha-registro', vacio: 'bg-borde' }
const TEXTO: Record<EstadoDia, string> = { cumplido: 'cumplido', registrado: 'registrado', vacio: 'sin registrar' }

export type DatosCabecera = {
  hoy: string
  inicial: string
  objetivo: string
  rachaRegistro: number
  rachaCumplimiento: number
  hoyCuenta: boolean
  seccionesMinimas: number
  /** Estado de cada día con registros: { 'AAAA-MM-DD': 'cumplido' | 'registrado' }. */
  estados: Record<string, EstadoDia>
  /** Ruta de la pantalla Plan (por defecto '/'). */
  ruta?: string
}

/**
 * Encabezado de Plan: título, rachas, perfil y tira de la semana. Vive en el
 * layout, así que no se vuelve a cargar al cambiar de día; lee la fecha de la URL.
 */
export function CabeceraPlan(d: DatosCabecera) {
  const sp = useSearchParams()
  const f = sp.get('fecha')
  const fecha = esFechaValida(f) && f <= d.hoy ? f : d.hoy
  // Día tocado: se marca al instante, antes de que llegue la página nueva.
  const [toque, setToque] = useState<{ dia: string; desde: string } | null>(null)
  const elegido = toque && toque.desde === fecha ? toque.dia : fecha
  const esHoy = elegido === d.hoy
  const largo = fechaLarga(elegido)
  const lunes = lunesDeLaSemana(elegido)
  const siguiente = sumarDias(lunes, 7)
  const ir = (dia: string) => setToque({ dia, desde: fecha })
  const ruta = d.ruta ?? '/'
  const href = (dia: string) => (dia === d.hoy ? ruta : `${ruta}?fecha=${dia}`)

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold first-letter:uppercase">{esHoy ? 'Hoy' : largo.split(' ')[0]}</h1>
          <p className="text-xs text-suave first-letter:uppercase">
            {esHoy ? largo : largo.split(' ').slice(1).join(' ')} · {d.objetivo}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-0.5 text-sm font-bold tabular-nums" title={`${d.rachaRegistro} días seguidos registrando`}>
            <Llama tipo="registro" apagada={d.rachaRegistro === 0} className="h-6 w-6" />{d.rachaRegistro}
          </span>
          <span className="flex items-center gap-0.5 text-sm font-bold tabular-nums" title={`${d.rachaCumplimiento} días seguidos cumpliendo tus metas`}>
            <Llama tipo="cumplimiento" apagada={d.rachaCumplimiento === 0} className="h-6 w-6" />{d.rachaCumplimiento}
          </span>
          <Link href="/perfil" aria-label="Mi perfil" className="ml-1 grid h-10 w-10 place-items-center rounded-full bg-secundario text-base font-bold text-white">
            {d.inicial}
          </Link>
        </div>
      </header>

      <nav aria-label="Días de la semana" className="flex items-center gap-1">
        <Link href={href(sumarDias(lunes, -7))} prefetch onClick={() => ir(sumarDias(lunes, -7))} aria-label="Semana anterior" className="px-1 text-xl text-suave">‹</Link>
        <ol className="grid flex-1 grid-cols-7 gap-1">
          {LETRAS.map((l, i) => {
            const dia = sumarDias(lunes, i)
            const e = d.estados[dia] ?? 'vacio'
            const futuro = dia > d.hoy
            const sel = dia === elegido
            const contenido = (
              <>
                <span className="text-[11px] text-suave">{l}</span>
                <Numero dia={dia} sel={sel} esHoy={dia === d.hoy} />
                <span className={`h-1.5 w-1.5 rounded-full ${futuro ? 'bg-transparent' : PUNTO[e]}`} />
              </>
            )
            return (
              <li key={dia}>
                {futuro
                  ? <span className="flex flex-col items-center gap-1 opacity-40">{contenido}</span>
                  : <Link href={href(dia)} prefetch onClick={() => ir(dia)} aria-current={sel ? 'date' : undefined}
                      aria-label={`${l} ${Number(dia.slice(8))}: ${TEXTO[e]}`} className="flex flex-col items-center gap-1">{contenido}</Link>}
              </li>
            )
          })}
        </ol>
        {siguiente <= d.hoy
          ? <Link href={href(siguiente)} prefetch onClick={() => ir(siguiente)} aria-label="Semana siguiente" className="px-1 text-xl text-suave">›</Link>
          : <span className="px-1 text-xl text-transparent" aria-hidden>›</span>}
      </nav>

      {esHoy && !d.hoyCuenta && (
        <p className="rounded-xl bg-acento-suave px-3 py-2 text-center text-sm text-acento">
          Registra al menos {d.seccionesMinimas} comidas hoy para {d.rachaRegistro > 0 ? 'mantener tu racha' : 'empezar una racha'} 🔥
        </p>
      )}
      {!esHoy && <Link href={ruta} onClick={() => ir(d.hoy)} className="block text-center text-sm font-medium text-acento">Volver a hoy</Link>}
    </div>
  )
}

/** Número del día; muestra un anillo animado mientras carga ese día. */
function Numero({ dia, sel, esHoy }: { dia: string; sel: boolean; esHoy: boolean }) {
  const { pending } = useLinkStatus()
  return (
    <span className={`grid h-8 w-8 place-items-center rounded-full text-sm font-semibold tabular-nums transition ${
      sel ? 'bg-acento text-sobre-acento' : esHoy ? 'text-acento ring-2 ring-acento' : ''} ${pending ? 'animate-pulse' : ''}`}>
      {Number(dia.slice(8))}
    </span>
  )
}
