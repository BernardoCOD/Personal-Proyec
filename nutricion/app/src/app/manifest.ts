import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Nutri – mi alimentación',
    short_name: 'Nutri',
    description: 'Registro de comidas, macros, peso y actividad física.',
    lang: 'es',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#110f19',
    theme_color: '#d94c18',
    icons: [
      { src: '/icons/nutri-v2-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/nutri-v2-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/nutri-v2-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
