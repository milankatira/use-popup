import path from 'node:path'
import tailwindcss from 'tailwindcss'
import { defineConfig } from 'vite'

const root = __dirname

// Builds the script customers load into public/, so Next.js deploys it with the app.
export default defineConfig({
  root,
  // The browser has no "process", so fill this in at build time.
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  // The app's tsconfig leaves JSX for Next.js to handle. Here Vite does it.
  esbuild: { jsx: 'automatic' },
  css: {
    postcss: {
      // Separate from the app's Tailwind config, so app styles stay out of the widget.
      plugins: [tailwindcss({ content: [path.join(root, '*.tsx')] })],
    },
  },
  // Do not treat public/ as an input as well.
  publicDir: false,
  build: {
    outDir: path.join(root, '../public'),
    // Keep the other files in public/.
    emptyOutDir: false,
    lib: {
      entry: path.join(root, 'index.ts'),
      name: 'UsePopupWidget',
      formats: ['umd'],
      // Customers' HTML points to this name, so do not change it.
      fileName: () => 'widget.umd.js',
    },
  },
})
