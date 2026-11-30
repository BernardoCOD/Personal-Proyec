'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { leerAvatar } from '@/lib/avatar'
import { datosUsuario } from '@/lib/datos'
import { cambiarCheck, type ResultadoCheck } from '@/lib/juego-servicio'
import { ErrorUsuario } from '@/lib/servicio'

/** Marca o desmarca un hábito hoy. Devuelve la recompensa para mostrarla. */
export async function alternarHabito(id: string, marcar: boolean): Promise<{ resultado?: ResultadoCheck | null; error?: string }> {
  if (!z.uuid().safeParse(id).success) return { error: 'Hábito no válido.' }
  const ctx = await datosUsuario()
  try {
    const resultado = await cambiarCheck(ctx, id, ctx.hoy, marcar)
    revalidatePath('/habitos')
    return { resultado }
  } catch (e) {
    if (e instanceof ErrorUsuario) return { error: e.message }
    throw e
  }
}

const esquemaHabito = z.object({
  id: z.uuid().optional().or(z.literal('').transform(() => undefined)),
  nombre: z.string().trim().min(1, 'Escribe un nombre.').max(80),
  icono: z.string().trim().min(1).max(16),
  tipo: z.enum(['diario', 'semanal', 'pendiente']),
  meta_semanal: z.coerce.number().int().min(1).max(7).optional(),
  atributo: z.enum(['disciplina', 'enfoque', 'fuerza', 'energia', 'mente']),
  dificultad: z.enum(['facil', 'normal', 'dificil']),
  hora: z.string().regex(/^\d{2}:\d{2}$/).optional().or(z.literal('').transform(() => undefined)),
})

export type EstadoHabito = { error?: string }

export async function guardarHabito(_: EstadoHabito, form: FormData): Promise<EstadoHabito> {
  const r = esquemaHabito.safeParse(Object.fromEntries(form))
  if (!r.success) return { error: r.error.issues[0].message }
  const { id, ...d } = r.data
  const { supabase, usuarioId } = await datosUsuario()
  const fila = {
    nombre: d.nombre, icono: d.icono, tipo: d.tipo, atributo: d.atributo, dificultad: d.dificultad,
    meta_semanal: d.tipo === 'semanal' ? (d.meta_semanal ?? 3) : null, hora: d.hora ?? null,
  }
  const { error } = id
    ? await supabase.from('habitos').update(fila).eq('id', id)
    : await supabase.from('habitos').insert({ ...fila, usuario_id: usuarioId })
  if (error) return { error: `No se pudo guardar: ${error.message}` }
  revalidatePath('/habitos')
  redirect('/habitos')
}

export async function pausarHabito(form: FormData) {
  const id = z.uuid().parse(form.get('id'))
  const activo = form.get('activo') === 'true'
  const { supabase } = await datosUsuario()
  await supabase.from('habitos').update({ activo }).eq('id', id)
  revalidatePath('/habitos')
  redirect('/habitos')
}

export async function eliminarHabito(form: FormData) {
  const id = z.uuid().parse(form.get('id'))
  const { supabase } = await datosUsuario()
  await supabase.from('habitos').delete().eq('id', id)
  revalidatePath('/habitos')
  redirect('/habitos')
}

/** Guarda el avatar; lo que no esté desbloqueado para tu nivel se descarta. */
export async function guardarAvatar(config: unknown): Promise<{ error?: string }> {
  const { supabase, usuarioId } = await datosUsuario()
  const { data: j } = await supabase.from('jugadores').select('nivel').eq('usuario_id', usuarioId).maybeSingle()
  if (!j) return { error: 'Abre la sección Hábitos para crear tu personaje.' }
  const avatar = leerAvatar(config, j.nivel)
  const { error } = await supabase.from('jugadores').update({ avatar }).eq('usuario_id', usuarioId)
  if (error) return { error: `No se pudo guardar: ${error.message}` }
  revalidatePath('/habitos')
  return {}
}
