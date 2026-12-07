const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

function setup() {
  const calls = { writes: 0, emails: 0 };
  const sandbox = {
    exports: {}, Request, Response, URL, console,
    fetch: async () => { calls.emails++; return new Response('{}'); },
  };
  const source = fs.readFileSync(path.join(__dirname, '../src/index.ts'), 'utf8');
  vm.runInNewContext(ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, sandbox);
  const env = {
    RESEND_API_KEY: 'test', ADMIN_PASSWORD: 'test',
    SIGNUPS: {
      put: async () => { calls.writes++; },
      get: async () => JSON.stringify({ name: 'Existing Guest', tier: 'general', intent: 'ticket' }),
    },
  };
  return { worker: sandbox.exports.default, calls, env };
}

test('every admission tier is closed, including legacy and unknown intent values', async () => {
  for (const tier of ['general', 'vip', 'exhibitor', 'sponsor']) {
    for (const intent of [undefined, 'ticket', '', 'unknown']) {
      const { worker, calls, env } = setup();
      const response = await worker.fetch(new Request('https://worker.test/', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Guest', email: 'guest@example.test', code: 'TEST-CLOSED', tier, intent }),
      }), env);
      assert.equal(response.status, 409);
      assert.equal((await response.json()).code, 'TICKETS_SOLD_OUT');
      assert.equal(calls.writes, 0);
      assert.equal(calls.emails, 0);
    }
  }
});

test('existing guest passes remain readable', async () => {
  const { worker, calls, env } = setup();
  const response = await worker.fetch(new Request('https://worker.test/pass?code=EXISTING'), env);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).code, 'EXISTING');
  assert.equal(calls.writes, 0);
  assert.equal(calls.emails, 0);
});

test('waitlist references remain separate from admission tickets', async () => {
  const { worker, calls, env } = setup();
  const response = await worker.fetch(new Request('https://worker.test/', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Guest', email: 'guest@example.test', code: 'WAITLIST-TEST', intent: 'waitlist' }),
  }), env);
  assert.equal(response.status, 200);
  assert.equal(calls.writes, 1);
});
