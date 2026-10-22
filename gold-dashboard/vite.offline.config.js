import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Builds a self-contained HTML file that can be opened directly in a browser.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  build: {
    outDir: 'offline',
    emptyOutDir: true,
  },
});
