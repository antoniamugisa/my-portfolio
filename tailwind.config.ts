import type { Config } from 'tailwindcss';

const color = (name: string) => `hsl(var(--${name}))`;
const withForeground = (name: string) => ({ DEFAULT: color(name), foreground: color(`${name}-foreground`) });

export default {
  darkMode: ['class'],
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        border: color('border'),
        input: color('input'),
        ring: color('ring'),
        background: color('background'),
        foreground: color('foreground'),
        card: color('card'),
        primary: withForeground('primary'),
        muted: withForeground('muted'),
        accent: withForeground('accent'),
      },
      boxShadow: {
        glow: 'var(--shadow-glow)',
        subtle: 'var(--shadow-subtle)',
        card: 'var(--shadow-card)',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        equalizer: {
          '0%, 100%': { transform: 'scaleY(0.35)' },
          '50%': { transform: 'scaleY(1)' },
        },
        'fade-in': { from: { opacity: '0' } },
        'circular-progress': {
          '0%, 100%': { strokeDashoffset: '62.83' },
          '50%': { strokeDashoffset: '0' },
        },
      },
      animation: {
        equalizer: 'equalizer 0.9s ease-in-out infinite',
        'fade-in': 'fade-in 0.5s ease',
        'circular-progress': 'circular-progress 2s ease-in-out infinite',
      },
    },
  },
} satisfies Config;
