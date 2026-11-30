import type { Metadata } from 'next'
import { Suspense } from 'react'
import { FormularioLogin } from './formulario'

export const metadata: Metadata = { title: 'Iniciar sesión' }

export default function PaginaLogin() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-4 py-10">
      <div className="mb-8 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/nutri-v2-192.png" alt="" width={72} height={72} className="mx-auto mb-3" />
        <h1 className="text-2xl font-bold">Nutri</h1>
        <p className="text-suave">Tu registro de comidas, macros y entrenamiento.</p>
      </div>
      <Suspense fallback={<div className="tarjeta h-72 animate-pulse" />}>
        <FormularioLogin />
      </Suspense>
    </main>
  )
}
