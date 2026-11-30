import { marcoNivel, pixelesAvatar, type ConfigAvatar } from '@/lib/avatar'

/** Avatar en pixel art dentro de un marco circular del color de tu nivel. */
export function Avatar({ config, nivel, tamano = 96, className = '' }: { config: ConfigAvatar; nivel: number; tamano?: number; className?: string }) {
  const marco = marcoNivel(nivel)
  const pixeles = pixelesAvatar(config)
  return (
    <svg viewBox="-3 -3 30 30" width={tamano} height={tamano} className={className} role="img"
      aria-label={`Tu avatar, nivel ${nivel} (marco ${marco.nombre.toLowerCase()})`}>
      <defs>
        <clipPath id="avatar-circulo"><circle cx="12" cy="12" r="13.4" /></clipPath>
      </defs>
      <circle cx="12" cy="12" r="13.4" fill="#4a3f6e" />
      <g clipPath="url(#avatar-circulo)" shapeRendering="crispEdges">
        <rect x="-2" y="18" width="28" height="8" fill="#3b3158" />
        {pixeles.map((p) => <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y + 1.5} width="1.02" height="1.02" fill={p.color} />)}
      </g>
      <circle cx="12" cy="12" r="13.9" fill="none" stroke={marco.color} strokeWidth="1.2" />
    </svg>
  )
}
