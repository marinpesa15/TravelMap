import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';

// The app itself at iPhone size, with Firebase replaced by in-memory demo data
// (see tests/e2e/server.mjs). The landing page has its own config.
export default {
  tests: 'tests/e2e/app/**/*.e2e.ts',
  targets: [{
    name: 'app',
    engine: web({ viewport: { width: 390, height: 844 } }),
    app: {
      url: 'http://127.0.0.1:0',
      command: { executable: 'node', args: ['tests/e2e/server.mjs', 'app', '{port}'] },
    },
  }],
} satisfies E2EConfig;
