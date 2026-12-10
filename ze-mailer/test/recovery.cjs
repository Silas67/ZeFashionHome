const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');
const ts = require('typescript');

const compiled = ts.transpileModule(fs.readFileSync(path.join(__dirname, '../src/index.ts'), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;

function setup(records = {}, provider) {
  const store = new Map(Object.entries(records).map(([key, value]) => [key, JSON.stringify(value)]));
  const requests = [];
  const sandbox = {
    exports: {}, Request, Response, URL, TextEncoder, crypto: webcrypto,
    console: { error() {} }, setTimeout: fn => { fn(); return 0; },
    fetch: async (url, options) => {
      const call = { url, headers: options.headers, payload: JSON.parse(options.body) };
      requests.push(call);
      assert.equal(url, 'https://api.resend.com/emails/batch');
      assert.ok(call.payload.length <= 100);
      return provider ? provider(call, requests.length) : new Response(JSON.stringify({ data: call.payload.map((_, i) => ({ id: `email-${requests.length}-${i}` })) }));
    },
  };
  vm.runInNewContext(compiled, sandbox);
  const env = {
    ADMIN_PASSWORD: 'test', RESEND_API_KEY: 'mock',
    SIGNUPS: {
      get: async key => store.get(key) ?? null,
      put: async (key, value) => { store.set(key, value); },
      delete: async key => store.delete(key),
      list: async options => {
        const all = [...store.keys()].sort();
        const start = Number(options?.cursor || 0);
        const keys = all.slice(start, start + 75).map(name => ({ name }));
        return { keys, list_complete: start + 75 >= all.length, cursor: String(start + 75) };
      },
    },
  };
  const worker = sandbox.exports.default;
  const send = (body = {}) => worker.fetch(new Request('https://worker.test/admin/announcement?password=test', {
    method: 'POST', body: JSON.stringify({ subject: 'Event update', message: 'Please read this update.', audience: 'everyone', ...body }),
  }), env);
  return { worker, env, store, requests, send };
}

function guests(count) {
  return Object.fromEntries(Array.from({ length: count }, (_, i) => [`ZE-GEN-${i}`, { name: `Guest ${i}`, email: `guest${i}@example.test`, intent: 'ticket', tier: 'general' }]));
}

test('201 recipients send in three batches; repeat requests skip accepted batches', async () => {
  const s = setup({ ...guests(201), duplicate: { name: 'Repeat', email: ' GUEST0@EXAMPLE.TEST ', intent: 'ticket' }, '__pass_alias__:OLD': { targetCode: 'ZE-GEN-0' }, sponsor: { type: 'sponsor', email: 'partner@example.test' } });
  const result = await (await s.send()).json();
  assert.equal(result.total, 201);
  assert.equal(result.accepted, 201);
  assert.equal(result.pending, 0);
  assert.deepEqual(s.requests.map(r => r.payload.length), [100, 100, 1]);
  for (const r of s.requests) for (const email of r.payload) assert.equal(typeof email.to, 'string');
  assert.equal((await (await s.send()).json()).accepted, 201);
  assert.equal(s.requests.length, 3);
  const admin = await (await s.worker.fetch(new Request('https://worker.test/admin?password=test'), s.env)).json();
  assert.equal(admin.signups.length, 203);
  assert.ok(admin.signups.every(x => !x.code.startsWith('__')));
});

test('partial quota failures preserve progress, report provider reason and retry only pending batches', async () => {
  let quota = true;
  const s = setup(guests(201), (call, number) => quota && number > 1
    ? new Response(JSON.stringify({ name: 'daily_quota_exceeded', message: 'Daily quota reached' }), { status: 429 })
    : new Response(JSON.stringify({ data: call.payload.map((_, i) => ({ id: `id-${number}-${i}` })) })));
  const first = await (await s.send()).json();
  assert.equal(first.accepted, 100);
  assert.equal(first.pending, 101);
  assert.ok(first.errors.includes('Daily quota reached'));
  assert.equal(s.requests.length, 2);
  const failedKey = s.requests[1].headers['Idempotency-Key'];
  quota = false;
  const second = await (await s.send()).json();
  assert.equal(second.accepted, 201);
  assert.equal(second.pending, 0);
  assert.equal(s.requests.length, 4);
  assert.equal(s.requests[2].headers['Idempotency-Key'], failedKey);
  assert.deepEqual(s.requests[2].payload, s.requests[1].payload);
});

test('temporary provider errors retry with the same idempotency key', async () => {
  const s = setup(guests(2), (call, n) => n < 3
    ? new Response(JSON.stringify({ message: 'Try later' }), { status: 503 })
    : new Response(JSON.stringify({ data: call.payload.map((_, i) => ({ id: String(i) })) })));
  assert.equal((await (await s.send()).json()).accepted, 2);
  assert.equal(new Set(s.requests.map(r => r.headers['Idempotency-Key'])).size, 1);
});

test('provider rejection is reported and unconfirmed stale batches are not blindly resent', async () => {
  const s = setup(guests(1), () => new Response(JSON.stringify({ message: 'Sender is not verified' }), { status: 403 }));
  const first = await (await s.send()).json();
  assert.equal(first.accepted, 0);
  assert.equal(first.pending, 1);
  assert.ok(first.errors.includes('Sender is not verified'));
  for (const key of s.store.keys()) if (key.endsWith(':attempt')) s.store.set(key, String(Date.now() - 25 * 3600000));
  const second = await (await s.send()).json();
  assert.equal(s.requests.length, 1);
  assert.ok(second.errors[0].includes('safe retry window'));
});

test('old QR resolves to retained pass and tier, without exposing private guest information', async () => {
  const s = setup({ 'ZE-GEN-KEPT': { name: 'Guest', email: 'private@example.test', phone: '123', tier: 'general' }, '__pass_alias__:ZE-VIP-OLD': { targetCode: 'ZE-GEN-KEPT' } });
  const response = await s.worker.fetch(new Request('https://worker.test/pass?code=ze-vip-old'), s.env);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { name: 'Guest', tier: 'general', code: 'ZE-GEN-KEPT' });
  s.store.delete('ZE-GEN-KEPT');
  assert.equal((await s.worker.fetch(new Request('https://worker.test/pass?code=ZE-VIP-OLD'), s.env)).status, 404);
});

test('unknown and waitlist passes are not turned into admission passes', async () => {
  const s = setup({ 'ZE-GEN-WAIT': { name: 'Guest', intent: 'waitlist' }, '__pass_alias__:ZE-GEN-OLD': { targetCode: 'ZE-GEN-WAIT' } });
  for (const code of ['ZE-GEN-OLD', 'ZE-GEN-UNKNOWN']) assert.equal((await s.worker.fetch(new Request(`https://worker.test/pass?code=${code}`), s.env)).status, 404);
});

test('authentication and audience filtering still apply to announcement batches', async () => {
  const s = setup({ ...guests(2), wait: { name: 'Waiting', email: 'wait@example.test', intent: 'waitlist' } });
  assert.equal((await s.worker.fetch(new Request('https://worker.test/admin/announcement', { method: 'POST' }), s.env)).status, 401);
  assert.equal((await s.send({ audience: 'invalid' })).status, 400);
  assert.equal((await (await s.send({ audience: 'waitlist' })).json()).total, 1);
  assert.equal(s.requests[0].payload[0].to, 'wait@example.test');
});

test('public signup requests cannot overwrite QR recovery or announcement records', async () => {
  const s = setup();
  for (const code of ['__pass_alias__:ZE-GEN-OLD', '__announcement__:test']) {
    const response = await s.worker.fetch(new Request('https://worker.test/', {
      method: 'POST', body: JSON.stringify({ name: 'Guest', email: 'guest@example.test', code, intent: 'waitlist' }),
    }), s.env);
    assert.equal(response.status, 400);
  }
  assert.equal(s.store.size, 0);
  assert.equal(s.requests.length, 0);
});
