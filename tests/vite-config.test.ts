import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { resolveConfig } from 'vite';

test('Vite keeps the server Gemini key out of client configuration', async () => {
  const previous = process.env.GEMINI_API_KEY;
  const marker = randomUUID();
  process.env.GEMINI_API_KEY = marker;
  try {
    for (const [command, mode] of [['serve', 'development'], ['build', 'production']] as const) {
      const { define, env } = await resolveConfig({ mode }, command);
      assert.ok(!JSON.stringify({ define, env }).includes(marker), `Gemini key exposed in ${mode}`);
    }
  } finally {
    if (previous === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previous;
  }
});
