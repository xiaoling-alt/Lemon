import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        lemon: '#F7C948',
        leaf: '#5C8A4D',
        cream: '#FDFAF4',
        dark: '#2D2A26',
      },
    },
  },
  plugins: [],
};
export default config;
