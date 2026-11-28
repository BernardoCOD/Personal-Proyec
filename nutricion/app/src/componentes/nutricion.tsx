import { fmt } from './ui'

export type ValoresNutricion = {
  calorias: number
  proteina_g: number
  carbohidratos_g: number
  grasa_g: number
  fibra_g: number
}

export type ColumnaNutricion = { titulo: string; detalle?: string; valores: ValoresNutricion; destacada?: boolean }

const FILAS: { clave: keyof ValoresNutricion; nombre: string; unidad: string; color?: string; decimales: number }[] = [
  { clave: 'calorias', nombre: 'Calorías', unidad: 'kcal', decimales: 0 },
  { clave: 'proteina_g', nombre: 'Proteína', unidad: 'g', color: 'bg-proteina', decimales: 1 },
  { clave: 'carbohidratos_g', nombre: 'Carbohidratos', unidad: 'g', color: 'bg-carbos', decimales: 1 },
  { clave: 'grasa_g', nombre: 'Grasas', unidad: 'g', color: 'bg-grasas', decimales: 1 },
  { clave: 'fibra_g', nombre: 'Fibra', unidad: 'g', decimales: 1 },
]

/** Tabla de información nutricional con varias columnas (lo registrado, por unidad, por 100 g). */
export function TablaNutricion({ columnas, fuente }: { columnas: ColumnaNutricion[]; fuente?: string | null }) {
  return (
    <section className="tarjeta">
      <h2 className="mb-2 font-semibold">Información nutricional</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-borde text-xs text-suave">
              <th className="py-1.5 text-left font-normal"><span className="sr-only">Nutriente</span></th>
              {columnas.map((c) => (
                <th key={c.titulo} className={`whitespace-nowrap py-1.5 pl-2 text-right align-bottom font-normal ${c.destacada ? 'text-texto' : ''}`}>
                  <span className={c.destacada ? 'font-semibold' : ''}>{c.titulo}</span>
                  {c.detalle && <span className="block text-[11px]">{c.detalle}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-borde">
            {FILAS.map((f) => (
              <tr key={f.clave}>
                <th scope="row" className="py-2 text-left font-normal">
                  <span className="flex items-center gap-2">
                    {f.color ? <span className={`h-2.5 w-2.5 rounded-full ${f.color}`} aria-hidden /> : <span className="w-2.5" />}
                    {f.nombre}
                  </span>
                </th>
                {columnas.map((c) => (
                  <td key={c.titulo} className={`whitespace-nowrap py-2 pl-2 text-right tabular-nums ${c.destacada ? 'font-semibold' : 'text-suave'}`}>
                    {fmt(c.valores[f.clave], f.decimales)} {f.unidad}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {fuente && <p className="mt-2 text-xs text-suave">Fuente: {fuente}</p>}
    </section>
  )
}

export const NOMBRE_FUENTE: Record<string, string> = {
  cenan: 'Tablas Peruanas de Composición de Alimentos (CENAN–INS)',
  usda: 'USDA FoodData Central',
  etiqueta: 'Etiqueta del producto (Open Food Facts o ingresada por ti)',
  usuario: 'Alimento creado por ti',
  receta: 'Receta',
}
