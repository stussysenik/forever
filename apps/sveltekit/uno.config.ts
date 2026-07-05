import { defineConfig, presetAttributify, presetWind, presetTypography } from 'unocss'

// Tachyons-style snap-to-grid spatial scale (px), ported from the production
// astro-portfolio-forever config. Index 0..12 -> rem. Drives padding/margin
// utilities so horizontal (ph/ml/mr) and vertical (pv/mt/mb) rhythm both snap
// to the same proportional grid. Usable via attributify, e.g. <div pa3 mt5>.
const tachyonsScale = [0, 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192, 256]
const rem = (i: string) => `${tachyonsScale[Number(i)] / 16}rem`
const fSize: Record<string, string> = {
  '1': '3rem', '2': '2.25rem', '3': '1.5rem',
  '4': '1.25rem', '5': '1rem', '6': '.875rem',
}

export default defineConfig({
  presets: [
    presetWind(),
    presetAttributify(),
    presetTypography({
      cssExtend: {
        'h1, h2, h3, h4': {
          'font-family': "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          'letter-spacing': '-0.025em',
        },
        'code': {
          'font-family': "'JetBrains Mono', ui-monospace, 'SF Mono', 'Cascadia Code', monospace",
          'font-size': '0.875em',
        },
        'pre': {
          'font-family': "'JetBrains Mono', ui-monospace, 'SF Mono', 'Cascadia Code', monospace",
          'border-radius': '8px',
        },
      },
    }),
  ],
  theme: {
    // The right-rail TOC is the only responsive `xl:` consumer and it is meant
    // to hide below 1200px (see TableOfContents.svelte). presetWind's default
    // `xl` is 1280px, which left a 1200–1280px dead zone where the TOC vanished
    // on common laptop viewports. Pin `xl` to 1200px to match that intent;
    // the other breakpoints keep their presetWind defaults.
    breakpoints: {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1200px',
      '2xl': '1536px',
    },
    colors: {
      bg: 'oklch(0.985 0.002 80)',
      'bg-alt': 'oklch(0.970 0.002 80)',
      surface: 'oklch(1.000 0 0)',
      'surface-raised': 'oklch(1.000 0 0)',
      text: 'oklch(0.145 0.005 285)',
      'text-secondary': 'oklch(0.365 0.005 285)',
      'text-muted': 'oklch(0.485 0.005 285)',
      'text-subtle': 'oklch(0.670 0.005 285)',
      accent: 'oklch(0.546 0.245 264)',
      'accent-hover': 'oklch(0.488 0.243 264)',
      'accent-subtle': 'oklch(0.932 0.042 264)',
      success: 'oklch(0.560 0.140 160)',
      warning: 'oklch(0.780 0.160 80)',
      danger: 'oklch(0.560 0.200 25)',
      design: 'oklch(0.580 0.180 350)',
      technology: 'oklch(0.540 0.200 260)',
      art: 'oklch(0.720 0.160 85)',
      film: 'oklch(0.540 0.160 300)',
      border: 'oklch(0.910 0.002 80)',
      'border-strong': 'oklch(0.670 0.005 285)',
      'border-subtle': 'oklch(0.970 0.002 80)',
    },
    fontFamily: {
      sans: ["'Inter'", '-apple-system', 'BlinkMacSystemFont', "'Segoe UI'", 'sans-serif'],
      mono: ["'JetBrains Mono'", 'ui-monospace', "'SF Mono'", "'Cascadia Code'", 'monospace'],
      serif: ["'Crimson Pro'", 'Georgia', "'Times New Roman'", 'serif'],
      display: ["'Space Grotesk'", 'system-ui', '-apple-system', 'sans-serif'],
    },
    fontSize: {
      '3xs': 'clamp(0.5625rem, 0.5rem + 0.15vw, 0.625rem)',
      '2xs': 'clamp(0.625rem, 0.58rem + 0.2vw, 0.75rem)',
      'xs': 'clamp(0.75rem, 0.7rem + 0.2vw, 0.875rem)',
      'sm': 'clamp(0.875rem, 0.82rem + 0.25vw, 1rem)',
      'base': 'clamp(1rem, 0.95rem + 0.25vw, 1.125rem)',
      'lg': 'clamp(1.125rem, 1rem + 0.5vw, 1.375rem)',
      'xl': 'clamp(1.375rem, 1.15rem + 0.75vw, 1.875rem)',
      '2xl': 'clamp(1.75rem, 1.4rem + 1.25vw, 2.5rem)',
      '3xl': 'clamp(2.25rem, 1.75rem + 1.75vw, 3.5rem)',
      '4xl': 'clamp(3rem, 2.25rem + 2.5vw, 5rem)',
      'display': 'clamp(3.5rem, 2.5rem + 4vw, 8rem)',
      'hero': 'clamp(4rem, 3rem + 5vw, 10rem)',
    },
    spacing: {
      '3xs': '0.0625rem',
      '2xs': '0.125rem',
      'xs': '0.25rem',
      'sm': '0.5rem',
      'md': '1rem',
      'lg': '1.5rem',
      'xl': '2rem',
      '2xl': '3rem',
      '3xl': '4rem',
      '4xl': '6rem',
      '5xl': '8rem',
      '6xl': '12rem',
    },
  },
  shortcuts: {
    'font-mono': 'font-mono',
    'font-sans': 'font-sans',
    'text-secondary': 'color-text-secondary',
    'text-muted': 'color-text-muted',
    'text-subtle': 'color-text-subtle',
    'text-accent': 'color-accent',
    'tracking-tighter': 'tracking-[-0.04em]',
    'tracking-tight': 'tracking-[-0.025em]',
    'tracking-normal': 'tracking-[-0.011em]',
    'tracking-wide': 'tracking-[0.025em]',
    'tracking-wider': 'tracking-[0.08em]',
    'tracking-widest': 'tracking-[0.15em]',
    'leading-tight': 'leading-[1.05]',
    'leading-snug': 'leading-[1.2]',
    'leading-normal': 'leading-[1.55]',
    'leading-relaxed': 'leading-[1.7]',
    // Tachyons line-length measures — ported from prod.
    'measure': 'max-w-[30rem]',
    'measure-narrow': 'max-w-[20rem]',
    'measure-wide': 'max-w-[40rem]',
  },
  rules: [
    [/^font-(\d+)$/, ([, d]) => ({ 'font-weight': d })],
    [/^bg-theme-(\w+)$/, ([, name]) => ({ backgroundColor: `var(--color-${name})` })],
    [/^text-theme-(\w+)$/, ([, name]) => ({ color: `var(--color-${name})` })],
    [/^border-theme-(\w+)$/, ([, name]) => ({ borderColor: `var(--color-${name})` })],
    // Tachyons snap-to-grid spacing (horizontal + vertical) — ported from prod.
    [/^f([1-6])$/, ([, d]) => ({ 'font-size': fSize[d], 'line-height': '1.2' })],
    [/^pa([0-9]|1[0-2])$/, ([, d]) => ({ padding: rem(d) })],
    [/^ph([0-9]|1[0-2])$/, ([, d]) => ({ 'padding-left': rem(d), 'padding-right': rem(d) })],
    [/^pv([0-9]|1[0-2])$/, ([, d]) => ({ 'padding-top': rem(d), 'padding-bottom': rem(d) })],
    [/^ma([0-9]|1[0-2])$/, ([, d]) => ({ margin: rem(d) })],
    [/^mt([0-9]|1[0-2])$/, ([, d]) => ({ 'margin-top': rem(d) })],
    [/^mb([0-9]|1[0-2])$/, ([, d]) => ({ 'margin-bottom': rem(d) })],
    [/^ml([0-9]|1[0-2])$/, ([, d]) => ({ 'margin-left': rem(d) })],
    [/^mr([0-9]|1[0-2])$/, ([, d]) => ({ 'margin-right': rem(d) })],
  ],
})
