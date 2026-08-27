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
        'stage-onyx': '#0B0C10',
        'saffron-blaze': '#FF9933',
        'hot-magenta': '#FF007F',
        'emerald-green': '#50C878',
      },
    },
  },
  plugins: [],
}
export default config
