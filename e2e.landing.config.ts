import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';

// The static page behind travel.marinpesa.dev.
export default {
  tests: 'tests/e2e/landing/**/*.e2e.ts',
  targets: [{
    name: 'landing',
    engine: web(),
    app: {
      url: 'http://127.0.0.1:0',
      command: { executable: 'node', args: ['tests/e2e/server.mjs', 'landing', '{port}'] },
    },
  }],
} satisfies E2EConfig;
