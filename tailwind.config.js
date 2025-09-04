/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./resources/**/*.blade.php",
    "./resources/**/*.js",
    "./resources/**/*.vue",
  ],
  theme: {
    extend: {
      colors: {
        crypto: {
          bitcoin: '#F7931A',
          ethereum: '#627EEA',
          binance: '#F0B90B',
          cardano: '#0033AD',
          solana: '#00FFA3',
          ripple: '#23292F',
          polkadot: '#E6007A',
          dogecoin: '#C2A633',
        },
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}

