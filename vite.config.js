import { defineConfig } from 'vite';

// GitHub Pages siteyi /shadow-and-bones-gym/ alt yolunda sunar.
// Geliştirmede kök (/) kullanılır; yalnızca derlemede alt yol eklenir.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/shadow-and-bones-gym/' : '/',
}));
