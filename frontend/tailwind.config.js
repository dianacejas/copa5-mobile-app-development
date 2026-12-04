/**
 * Copa 5 Torneos — Tokens de diseño (Tailwind CSS v4)
 *
 * Paleta institucional:
 *   - Base oscura principal:   #15070a
 *   - Coffee Bean intermedia:  #1a090d
 *   - Superficie elevada:      #241319
 *   - Mauve Shadow (bordes):   #52414c
 *   - Evergreen (clasificado): #19381f
 *   - Lime Cream (acento):     #c5d86d
 *   - Cinnamon Wood (alerta):  #c57b57
 */
/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
      colors: {
        obsidian: '#15070a',
        coffee: '#1a090d',
        plumSurface: '#241319',
        mauve: '#52414c',
        mauveSoft: '#a89a9f',
        evergreen: '#19381f',
        lime: '#c5d86d',
        cinnamon: '#c57b57',

        primary: '#c5d86d',
        'primary-foreground': '#15070a',
        secondary: '#c57b57',
        'secondary-foreground': '#26130b',
        tertiary: '#a89a9f',
        'tertiary-foreground': '#f5f5f5',
      },
      borderRadius: {
        field: 'calc(var(--radius) * 1.5)',
      },
      boxShadow: {
        surface: 'var(--surface-shadow)',
        overlay: 'var(--overlay-shadow)',
      },
    },
  },
}
