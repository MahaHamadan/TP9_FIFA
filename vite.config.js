import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // The project intentionally keeps React components in .js files (as requested)
  // instead of .jsx. Teach Vite's esbuild layer to parse those files as JSX too.
  esbuild: {
    include: /src\/.*\.(js|jsx)$/,
    exclude: /node_modules/,
    loader: 'jsx',
    jsx: 'automatic',
    jsxImportSource: 'react',
  },
  server: {
    port: 5173,
    open: false,
  },
  preview: {
    port: 4173,
  },
});
