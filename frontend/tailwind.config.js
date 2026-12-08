/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Outfit"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        canvas: {
          light: '#FAF8F5',
          dark: '#121110',
        },
        surface: {
          light: '#FFFFFF',
          dark: '#1C1A18',
        },
        sand: {
          light: '#F2EDE4',
          dark: '#262320',
        },
        spruce: {
          DEFAULT: '#165B4A',
          hover: '#104538',
          soft: '#E6F2EE',
          mint: '#2DA082',
        },
        terracotta: {
          DEFAULT: '#C24E2B',
          hover: '#A33D1F',
          soft: '#FBECE7',
          coral: '#E06A46',
        },
        stoneborder: {
          light: '#E4DDD2',
          dark: '#2F2B26',
        },
      },
      borderRadius: {
        sm: '10px',
        DEFAULT: '12px',
        md: '12px',
        lg: '16px',
        xl: '20px',
        '2xl': '24px',
        '3xl': '28px',
      },
      boxShadow: {
        soft: '0 2px 10px rgba(28, 25, 23, 0.05)',
        card: '0 8px 24px rgba(28, 25, 23, 0.06)',
        modal: '0 20px 48px rgba(28, 25, 23, 0.16)',
        'matte-sm':
          '0 2px 0 rgba(28, 25, 23, 0.06), 0 6px 14px -4px rgba(28, 25, 23, 0.08)',
        'matte-md':
          '0 4px 0 rgba(28, 25, 23, 0.07), 0 12px 26px -6px rgba(28, 25, 23, 0.11)',
        'matte-lg':
          '0 6px 0 rgba(28, 25, 23, 0.08), 0 22px 44px -10px rgba(28, 25, 23, 0.15)',
        'matte-stage':
          '0 8px 0 rgba(28, 25, 23, 0.06), 0 24px 48px -12px rgba(28, 25, 23, 0.14)',
        'matte-active':
          '0 4px 0 rgba(22, 91, 74, 0.18), 0 14px 28px -8px rgba(22, 91, 74, 0.16)',
        'matte-terracotta':
          '0 4px 0 rgba(194, 78, 43, 0.18), 0 14px 28px -8px rgba(194, 78, 43, 0.16)',
        'matte-dark-sm':
          '0 2px 0 rgba(0, 0, 0, 0.44), 0 8px 18px -4px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(245, 242, 236, 0.05)',
        'matte-dark-md':
          '0 4px 0 rgba(0, 0, 0, 0.5), 0 14px 30px -6px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(245, 242, 236, 0.06)',
        'matte-dark-lg':
          '0 6px 0 rgba(0, 0, 0, 0.55), 0 24px 48px -10px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(245, 242, 236, 0.07)',
        'matte-dark-stage':
          '0 8px 0 rgba(0, 0, 0, 0.5), 0 26px 52px -12px rgba(0, 0, 0, 0.68), inset 0 1px 0 rgba(245, 242, 236, 0.06)',
        'matte-dark-active':
          '0 4px 0 rgba(45, 160, 130, 0.28), 0 16px 32px -8px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(124, 224, 195, 0.14)',
        'matte-dark-terracotta':
          '0 4px 0 rgba(224, 106, 70, 0.28), 0 16px 32px -8px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(224, 106, 70, 0.14)',
      },
      transitionTimingFunction: {
        craft: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
