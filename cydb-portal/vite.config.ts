/// <reference types="vitest/config" />
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
  },
  // SOCIAL_MIDDLEWARE_URL is used as the development fallback for runtime config.
  // VITE_ is kept so Vite's default prefix still works.
  envPrefix: ['VITE_', 'SOCIAL_MIDDLEWARE_URL'],
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
