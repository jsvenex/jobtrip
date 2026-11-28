import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The live site is served from https://jsvenex.github.io/jobtrip/
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/jobtrip/' : '/',
  plugins: [react()],
}));
