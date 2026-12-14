/* Tailwind build for the 1206 page. Same defaults the CDN script used (Tailwind v3),
   compiled once into styles.css so the page loads no CSS from the internet. */
module.exports = {
  content: ['./index.html', './vendor/icons.js'],
  darkMode: 'class',
  theme: { extend: {} },
  plugins: []
};
