import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        lemon: '#F7C948',
        leaf: '#5C8A4D',
        cream: '#FDFAF4',
        dark: '#2D2A26',
        peach: '#E8A87C',
      },
      fontFamily: {
        display: ['Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['Nunito', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        'lemon': '0 10px 40px -10px rgba(247, 201, 72, 0.30)',
        'lemon-lg': '0 20px 60px -10px rgba(247, 201, 72, 0.35)',
      },
    },
  },
  plugins: [],
}
export default config
