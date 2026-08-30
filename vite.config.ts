/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
const dirname = typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  // GitHub Pages serves the site from /<repository>/ rather than from the
  // root, so the deployment workflow passes that prefix in. Everywhere else
  // (dev, Storybook, Playwright, a local preview) it stays '/'.
  base: process.env.VITE_BASE ?? '/',
  plugins: [react()],
  server: {
    // Honour a port assigned by the harness. Falls back to Vite's default,
    // which is the port the Playwright config expects.
    port: Number(process.env.PORT) || 5173,
  },
  test: {
    projects: [{
      // Plain unit tests for the store, the seed builder and the reducer.
      extends: true,
      test: {
        name: 'unit',
        environment: 'jsdom',
        include: ['src/**/*.test.ts', 'src/**/*.test.tsx']
      }
    }, {
      extends: true,
      plugins: [
      // The plugin will run tests for the stories defined in your Storybook config
      // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
      storybookTest({
        configDir: path.join(dirname, '.storybook')
      })],
      optimizeDeps: { include: ['aria-query', 'lz-string', 'dom-accessibility-api', 'pretty-format', 'axe-core'] },
      test: {
        name: 'storybook',
        browser: {
          enabled: true,
          headless: true,
          provider: playwright({}),
          instances: [{
            browser: 'chromium'
          }]
        }
      }
    }]
  }
});