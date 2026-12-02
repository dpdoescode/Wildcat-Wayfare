/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [tailwindcss(), react(), babel({ plugins: ['babel-plugin-react-compiler'] })],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './vite-setup.ts',
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
