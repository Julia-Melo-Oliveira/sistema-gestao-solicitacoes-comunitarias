
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
    clearMocks: true,
    restoreMocks: true
  },
  coverage: {
    provider: 'v8',
    reporter: ['text', 'html'],
    include: ['script.js'],
    exclude: ['tests/**']
  }
});

