import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          base: '#0B0D10',
          card: '#14181F',
          elev: '#1B2129',
        },
        line: '#232A33',
        ink: {
          DEFAULT: '#F5F7FA',
          muted: '#9CA3AF',
          dim: '#6B7280',
        },
        accent: {
          DEFAULT: '#34D399',
          dim: '#10B981',
        },
        warn: '#F59E0B',
        danger: '#F87171',
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"Hiragino Sans"',
          '"Hiragino Kaku Gothic ProN"',
          '"Noto Sans JP"',
          '"Yu Gothic"',
          'Meiryo',
          'system-ui',
          'sans-serif',
        ],
        mono: [
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Consolas',
          '"Liberation Mono"',
          'monospace',
        ],
      },
    },
  },
  plugins: [],
};

export default config;
