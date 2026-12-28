import { defineConfig } from 'vite';
import { PROGRAMS } from './src/data/programs.js';
import { htmlParts } from './templates/plugin.js';

export default defineConfig({
  // GitHub Pages siteyi bu alt klasörde yayınlar.
  base: '/shadow-and-bones-gym/',
  appType: 'mpa', // olmayan adres, GitHub Pages'teki gibi ana sayfayı değil 404 verir
  plugins: [htmlParts()],
  build: {
    rolldownOptions: {
      input: ['index.html', ...PROGRAMS.map(({ id }) => `programlar/${id}/index.html`), 'uyelik/index.html', 'hakkimizda/index.html'],
    },
  },
});
