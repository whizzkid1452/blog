import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const resolveFromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      { find: /^@\/(features|shared)\//, replacement: `${resolveFromRoot('./')}$1/` },
      { find: /^@\//, replacement: resolveFromRoot('./src/') },
    ],
  },
});
