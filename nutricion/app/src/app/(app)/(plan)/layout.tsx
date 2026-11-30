import { Suspense } from 'react'
import { CabeceraPlan } from '@/componentes/semana'
import { NOMBRE_OBJETIVO } from '@/componentes/ui'
import { datosRegistrados } from '@/lib/datos'
import { cargarProgreso } from '@/lib/progreso'
import { REGLAS } from '@/lib/racha'

/**
 * Layout de Plan: el encabezado (rachas, perfil y tira de la semana) se carga
 * aquí una vez y queda fijo; al cambiar de día solo se vuelve a cargar la
 * página con las comidas de ese día.
 */
export default function LayoutPlan({ children }: LayoutProps<'/'>) {
  return (
    <div className="space-y-4">
      <Suspense fallback={<CabeceraCargando />}>
        <Cabecera />
      </Suspense>
      {children}
    </div>
  )
}

async function Cabecera() {
  const { supabase, perfil, objetivo, hoy } = await datosRegistrados()
  const progreso = await cargarProgreso(supabase, hoy, 1)
  return (
    <CabeceraPlan
      hoy={hoy}
      inicial={(perfil.nombre ?? '?').trim().charAt(0).toUpperCase()}
      objetivo={NOMBRE_OBJETIVO[objetivo.tipo]}
      rachaRegistro={progreso.registro.actual}
      rachaCumplimiento={progreso.cumplimiento.actual}
      hoyCuenta={progreso.registro.hoyCuenta}
      seccionesMinimas={REGLAS.seccionesMinimas}
      estados={Object.fromEntries(progreso.estados)}
    />
  )
}

function CabeceraCargando() {
  return (
    <div className="animate-pulse space-y-4" aria-busy>
      <div className="flex items-center justify-between">
        <div className="space-y-1.5"><div className="h-7 w-20 rounded bg-borde" /><div className="h-3 w-40 rounded bg-borde/70" /></div>
        <div className="h-10 w-10 rounded-full bg-borde" />
      </div>
      <div className="h-[60px] rounded-xl bg-borde/50" />
    </div>
  )
}
