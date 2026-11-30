'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Avatar } from '@/componentes/avatar'
import { ACCESORIOS_OPC, PEINADOS_OPC, PELOS, PIELES, ROPAS, type ConfigAvatar, type Opcion } from '@/lib/avatar'
import { guardarAvatar } from '../acciones'

export function EditorAvatar({ inicial, nivel, nombre, resumen }: { inicial: ConfigAvatar; nivel: number; nombre: string; resumen: string }) {
  const router = useRouter()
  const [c, setC] = useState(inicial)
  const [guardando, iniciar] = useTransition()
  const [mensaje, setMensaje] = useState('')
  const cambiado = JSON.stringify(c) !== JSON.stringify(inicial)

  const grupo = <K extends keyof ConfigAvatar>(titulo: string, clave: K, opciones: Opcion<ConfigAvatar[K]>[]) => (
    <div>
      <p className="etiqueta">{titulo}</p>
      <div className="flex flex-wrap gap-2">
        {opciones.map((o) => {
          const bloqueado = o.nivel > nivel
          const activo = c[clave] === o.valor
          return (
            <button key={String(o.valor)} type="button" disabled={bloqueado} onClick={() => { setC({ ...c, [clave]: o.valor }); setMensaje('') }}
              aria-pressed={activo} title={bloqueado ? `Se desbloquea en el nivel ${o.nivel}` : o.nombre}
              className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs transition ${activo ? 'border-secundario bg-secundario-suave font-semibold text-secundario' : 'border-borde'} ${bloqueado ? 'opacity-45' : ''}`}>
              {o.color && <span className="h-4 w-4 rounded-full ring-1 ring-black/10" style={{ background: o.color }} aria-hidden />}
              {o.nombre}
              {bloqueado && <span className="juego text-[10px]">🔒 NV{o.nivel}</span>}
            </button>
          )
        })}
      </div>
    </div>
  )

  return (
    <section className="tarjeta space-y-4">
      <div className="flex flex-col items-center gap-2 rounded-2xl bg-gradient-to-b from-secundario-suave to-transparent py-4">
        <Avatar config={c} nivel={nivel} tamano={150} />
        <p className="text-lg font-bold">{nombre}</p>
        <p className="juego text-xs text-suave">{resumen}</p>
      </div>
      {grupo('Piel', 'piel', PIELES)}
      {grupo('Peinado', 'peinado', PEINADOS_OPC)}
      {grupo('Color de pelo', 'pelo', PELOS)}
      {grupo('Ropa', 'ropa', ROPAS)}
      {grupo('Accesorio', 'accesorio', ACCESORIOS_OPC)}
      {mensaje && <p role="status" className="text-sm text-secundario">{mensaje}</p>}
      <button type="button" className="boton w-full" disabled={!cambiado || guardando}
        onClick={() => iniciar(async () => {
          const r = await guardarAvatar(c)
          setMensaje(r.error ?? '✓ Personaje guardado')
          if (!r.error) router.refresh()
        })}>
        {guardando ? 'Guardando…' : 'Guardar personaje'}
      </button>
    </section>
  )
}
