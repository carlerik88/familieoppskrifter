import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef7ee',
          100: '#fcecd6',
          200: '#f8d5ad',
          300: '#f3b879',
          400: '#ed9043',
          500: '#e97520',
          600: '#da5b16',
          700: '#b54314',
          800: '#913618',
          900: '#752f17',
          950: '#3f150a',
        },
        secondary: {
          50: '#f6f7f6',
          100: '#e2e6e1',
          200: '#c5ccc3',
          300: '#a0ab9d',
          400: '#7b8977',
          500: '#606e5c',
          600: '#4b5749',
          700: '#3e473c',
          800: '#343b32',
          900: '#2c322b',
          950: '#171b17',
        }
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
