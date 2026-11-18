import type { Config } from 'tailwindcss';
import plugin from 'tailwindcss/plugin';

/**
 * Every value maps to src/styles/tokens.css (built from docs/design-tokens.md).
 * Default Tailwind colours, radii, spacing and font sizes are replaced, not extended,
 * so an off-token class fails to compile instead of drifting.
 */
const v = (name: string) => `var(--${name})`;

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: ['variant', ['[data-theme="dark"] &', '[data-theme-scope="dark"] &']],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      white: '#ffffff',
      bg: v('bg'),
      surface: v('surface'),
      sunk: v('sunk'),
      ink: v('ink'),
      muted: v('muted'),
      line: v('line'),
      primary: { DEFAULT: v('primary'), soft: v('primary-soft'), on: v('on-primary') },
      agent: { DEFAULT: v('agent'), soft: v('agent-soft'), ink: v('agent-ink') },
      danger: { DEFAULT: v('danger'), soft: v('danger-soft') },
      success: { DEFAULT: v('success'), soft: v('success-soft') },
      frame: v('frame'),
      'card-border': v('card-border'),
      'btn-border': v('btn-border'),
      'input-border': v('input-border'),
      'float-border': v('float-border'),
      'topbar-border': v('topbar-border'),
      'inner-border': v('inner-border'),
      'chip-border': v('chip-border'),
      'chip-ink': v('chip-ink'),
      'count-ink': v('count-ink'),
      'nav-current-ink': v('nav-current-ink'),
      'pill-info-ink': v('pill-info-ink'),
      'pill-success-ink': v('pill-success-ink'),
      'pill-danger-ink': v('pill-danger-ink'),
      'pill-agent-ink': v('pill-agent-ink'),
      'toast-ink': v('toast-ink'),
      'primary-action-ink': v('primary-action-ink'),
      'banner-border': v('banner-border'),
    },
    // Spacing scale (px): 4, 6, 8, 10, 12, 14, 16, 18, 22, 28, plus 20 for page padding (tokens: 20–22). Keys are n x 4px.
    spacing: {
      0: '0px',
      px: '1px',
      0.5: '2px',
      1: '4px',
      1.5: '6px',
      2: '8px',
      2.5: '10px',
      3: '12px',
      3.5: '14px',
      4: '16px',
      4.5: '18px',
      5: '20px',
      5.5: '22px',
      7: '28px',
    },
    borderRadius: {
      none: '0px',
      seg: '3px',
      tag: '6px',
      'btn-sm': '8px',
      control: '10px', // inputs and buttons
      inner: '12px',
      card: '14px',
      panel: '16px',
      sheet: '18px',
      full: '9999px',
    },
    fontFamily: {
      display: v('font-display'),
      body: v('font-body'),
      mono: ['ui-monospace', 'Menlo', 'monospace'],
    },
    fontSize: {
      count: ['11.5px', { lineHeight: '1' }],
      label: ['12px', { lineHeight: '1.4' }],
      caption: ['12.5px', { lineHeight: '1.4' }],
      small: ['13px', { lineHeight: '1.45' }],
      meta: ['13.5px', { lineHeight: '1.45' }],
      ui: ['14px', { lineHeight: '1.4' }],
      body: ['15px', { lineHeight: '1.5' }],
      card: ['15.5px', { lineHeight: '1.15' }],
      panel: ['16px', { lineHeight: '1.15' }],
      brand: ['17px', { lineHeight: '1.1' }],
      section: ['18px', { lineHeight: '1.15' }],
      dialog: ['20px', { lineHeight: '1.15' }],
      heading: ['22px', { lineHeight: '1.15' }],
      display: ['28px', { lineHeight: '1.15' }],
      kpi: ['34px', { lineHeight: '1' }],
    },
    fontWeight: {
      normal: '400',
      medium: '500',
      semibold: '600',
      heading: '650',
      bold: '700',
      brand: '750',
    },
    extend: {
      // Mockup breakpoints: portal layout from 961px, compact top bar up to 560px.
      screens: { wide: '961px', narrow: { max: '560px' } },
      opacity: { 45: '0.45' },
      // Layers from the mockup: top bar 40, voice 56, scrim 60, drawer 61, dialog 62, toast 70.
      zIndex: { topbar: '40', voice: '56', scrim: '60', drawer: '61', dialog: '62', toast: '70' },
      width: { seg: '16px', play: '28px', mark: '34px', touch: '44px', fab: '58px', nav: '220px' },
      height: { seg: '5px', play: '28px', mark: '34px', touch: '44px', fab: '58px', count: '19px' },
      minWidth: { count: '19px', touch: '44px' },
      minHeight: { touch: '44px' },
      maxWidth: { page: '1440px', dialog: '420px', panel: '400px', nav: '220px' },
      boxShadow: {
        card: v('card-shadow'),
        float: v('float-shadow'),
        fab: v('fab-shadow'),
        primary: v('primary-action-shadow'),
        'nav-current': v('nav-current-shadow'),
      },
      backgroundColor: {
        btn: v('btn-bg'),
        input: v('input-bg'),
        chip: v('chip-bg'),
        'chip-hover': v('chip-bg-hover'),
        count: v('count-bg'),
        'nav-current': v('nav-current-bg'),
        'pill-info': v('pill-info-bg'),
        'pill-success': v('pill-success-bg'),
        'pill-danger': v('pill-danger-bg'),
        'pill-agent': v('pill-agent-bg'),
        'trace-box': v('trace-box-bg'),
        banner: v('banner-bg'),
        inner: v('inner-bg'),
        toast: v('toast-bg'),
        topbar: v('topbar-bg'),
        float: v('float-bg'),
        scrim: v('scrim'),
      },
      borderColor: { 'btn-hover': v('btn-border-hover') },
      keyframes: {
        pulse: { '0%, 100%': { opacity: '0.25' }, '50%': { opacity: '1' } },
        ring: { '0%': { boxShadow: '0 0 0 0 var(--ring-from)' }, '100%': { boxShadow: '0 0 0 18px var(--ring-to)' } },
      },
      animation: {
        'seg-pulse': 'pulse 1.4s ease-in-out infinite',
        ring: 'ring 1.4s ease-out infinite',
      },
    },
  },
  plugins: [
    // Backgrounds that are a colour in light and a gradient in dark need the `background` shorthand.
    plugin(({ addUtilities }) => {
      addUtilities({
        '.paint-page': { background: v('page-bg') },
        '.paint-card': { background: v('card-bg') },
        '.paint-primary': { background: v('primary-action-bg') },
        '.paint-mark': { background: v('mark-bg') },
      });
    }),
  ],
};

export default config;
