// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Couleurs de fond et de surface
        'prime-bg': '#101010',
        'main-dark-bg': '#0A0A0A',
        'card-dark': '#212121',
        'card-light': '#2A2A2A',
        'input-bg': '#2C2C2C',
        'input-field-bg': '#171717',

        // Couleurs de texte
        'text-primary': '#E0E0E0',
        'text-base': '#D0D0D0',
        'text-highlight': '#FFFFFF',
        'text-muted': '#A0A0A0',
        'text-secondary': '#B0B0B0',

        // Couleurs d'accent et de contraste (maintenant sans orange vif)
        // Remplacé accent-primary et accent-orange par des bleus ou des gris si pas déjà définis
        'accent-primary': '#4FC3F7', // Ancien accent-secondary (bleu doux)
        'accent-secondary': '#808080', // Nouveau gris pour un accent plus neutre
        'accent-blue-vivid': '#2196F3',
        'accent-purple-vivid': '#9C27B0',
        'green-status': '#4CAF50',
        'red-status': '#F44336',
        'blue-info': '#2196F3',

        // Couleurs des bordures
        'border-soft': '#333333',
        'border-color': '#3C3C3C',

        // Couleurs d'ombre
        'shadow-grey-light': 'rgba(160, 160, 160, 0.1)',
        'shadow-grey-medium': 'rgba(160, 160, 160, 0.2)',
        'shadow-grey-strong': 'rgba(160, 160, 160, 0.3)',
      },
      boxShadow: {
        'medium': '0 4px 10px var(--tw-shadow-grey-medium), 0 1px 3px var(--tw-shadow-grey-medium)',
        'strong': '0 8px 20px var(--tw-shadow-grey-strong), 0 4px 6px var(--tw-shadow-grey-strong)',
        'inset-soft': 'inset 0 2px 4px var(--tw-shadow-grey-light)',
        'inner-concave': 'inset 0 3px 6px rgba(0, 0, 0, 0.8), inset 0 -3px 6px rgba(50, 50, 50, 0.2)',
        // 'glow-accent' et 'glow-orange' sont supprimés ou remplacés par des versions grises/bleues
        'glow-accent': '0 0 10px rgba(79, 195, 247, 0.6)', // Bleu doux au lieu d'orange
        'glow-secondary': '0 0 12px rgba(128, 128, 128, 0.7)', // Nouveau glow gris
        'glow-blue': '0 0 12px rgba(33, 150, 243, 0.7)',
      },
      borderRadius: {
        '2xl': '1.5rem',
        'xl': '1rem',
        'lg': '0.625rem',
      },
      gradientColorStops: theme => ({
        ...theme('colors'),
        // Remplacé le dégradé de bouton orange par un dégradé de gris/noir ou bleu
        'gradient-button': theme('colors.card-light'), // Un gris doux pour le fond
        'gradient-primary-btn': theme('colors.accent-blue-vivid'),
        'gradient-accent-btn': theme('colors.accent-secondary'), // Utilise le nouveau gris
      }),
    },
  },
  plugins: [],
};