import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

const nodeStub = fileURLToPath(new URL('./src/stubs/node-empty.js', import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  builder: { compat: true }, // use Rollup instead of Rolldown to avoid native crash
  server: {
    host: true,
  },
  optimizeDeps: {
    include: ['recharts'],
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      // Prevent socket.io-client (bundled inside the SDK dist) from executing
      // any Node.js-only code in the browser. Two complementary transforms:
      // 1. Pre-initialize all hasRequired* memoization flags to 1 so every
      //    lazy-loader returns immediately on its guard check, regardless of
      //    where or how it is called.
      // 2. Replace standalone top-level require*() calls with (void 0) as a
      //    belt-and-suspenders measure.
      // RealtimeService is never used, so this is safe.
      name: 'strip-sdk-nodejs-init',
      transform(code, id) {
        if (!id.includes('index.esm.js') && !id.includes('@myorg/sdk')) return
        return code
          .replace(/^var hasRequired(\w+);$/gm, 'var hasRequired$1 = 1;')
          .replace(/^require\w+\(\);$/gm, '(void 0);')
      },
    },
  ],
  define: {
    'global':           'globalThis',
    'process.nextTick': '((fn, ...args) => setTimeout(() => fn(...args), 0))',
    'process.env':      '({})',
    'process.pid':      '0',
    'process.argv':     '([])',
    'process.versions': '({})',
  },
  resolve: {
    conditions: ['import', 'browser', 'module', 'default'],
    alias: {
      child_process:    nodeStub,
      fs:               nodeStub,
      net:              nodeStub,
      tls:              nodeStub,
      bufferutil:       nodeStub,
      'utf-8-validate': nodeStub,
    },
  },
})
