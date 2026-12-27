import assert from 'node:assert/strict';
import { afterEach, beforeEach, mock, test } from 'node:test';
import { SignJWT } from 'jose';
import type { NextFetchEvent } from 'next/server';
import { NextRequest } from 'next/server';
import { moduleLoader } from './helpers/load-module';

const PRODUCT = 'neo-landing';
const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const yes = async () => Response.json({ valid: true, product: PRODUCT });
const no = async () => Response.json({ valid: false, reason: 'revoked' });
const down = async (): Promise<Response> => { throw new TypeError('fetch failed'); };

const saved = { ...process.env };
const { fetch } = globalThis;
const { timeout } = AbortSignal;
beforeEach(() => mock.timers.enable({ apis: ['setTimeout', 'Date'] }));
afterEach(() => {
  mock.timers.reset();
  Object.assign(globalThis, { fetch });
  Object.assign(AbortSignal, { timeout });
  for (const name of Object.keys(process.env)) if (!(name in saved)) delete process.env[name];
  Object.assign(process.env, saved);
});

/** Lets finished answers arrive; the clock stands still. */
const settle = () => new Promise((done) => setImmediate(done));

/** A freshly started site. `server` is what the license server does and can be replaced. */
function startSite(server: () => Promise<Response>, key = 'my-key') {
  const site = {
    server,
    questions: [] as unknown[],
    background: [] as Promise<unknown>[],
    patience: 0,
    /** Opens a page: true = the site, false = "License Inactive", undefined = still waiting. */
    async visit() {
      let opened: boolean | undefined;
      void isLicensed((work) => site.background.push(work)).then((answer) => { opened = answer; });
      await settle();
      return { get opened() { return opened; } };
    },
  };
  Object.assign(globalThis, {
    fetch: (url: string, init: { body: string }) => { site.questions.push({ url, ...JSON.parse(init.body) }); return site.server(); },
  });
  Object.assign(AbortSignal, { timeout: (ms: number) => { site.patience = ms; } });
  process.env.LICENSE_KEY = key;
  process.env.NEXT_PUBLIC_APP_URL = 'https://www.client.test';
  const { isLicensed } = moduleLoader({})('lib/license.ts') as {
    isLicensed: (runInBackground: (work: Promise<unknown>) => void) => Promise<boolean>;
  };
  return site;
}

test('without a key the site is closed and nobody is asked', async () => {
  for (const key of ['', '  ']) {
    const site = startSite(yes, key);
    assert.equal((await site.visit()).opened, false);
    assert.equal(site.questions.length, 0);
  }
});

test('a good license is asked about once an hour, and nobody waits for the renewal', async () => {
  const site = startSite(yes);
  assert.equal((await site.visit()).opened, true);
  assert.deepEqual(site.questions, [{ url: 'https://license-server-phi-eight.vercel.app/api/validate', key: 'my-key', product: PRODUCT, domain: 'https://www.client.test' }]);

  mock.timers.tick(59 * MINUTE);
  await site.visit();
  assert.equal(site.questions.length, 1);

  mock.timers.tick(MINUTE);
  site.server = () => new Promise(() => {});
  assert.equal((await site.visit()).opened, true);
  assert.equal((await site.visit()).opened, true);
  assert.equal(site.questions.length, 2, 'two visitors share one question');
});

test('a revoked license closes the site within the hour, a returned one opens it within a minute', async () => {
  const site = startSite(yes);
  await site.visit();
  site.server = no;
  mock.timers.tick(60 * MINUTE);
  await site.visit();
  assert.equal((await site.visit()).opened, false);

  site.server = yes;
  assert.equal((await site.visit()).opened, false);
  mock.timers.tick(MINUTE);
  assert.equal((await site.visit()).opened, true);
});

test('an outage does not close a paid site, and the next question comes five minutes later', async () => {
  for (const outage of [
    down,
    async () => Response.json({ valid: false, error: 'database' }, { status: 503 }),
    async () => new Response('<html>Not found</html>', { status: 404 }),
    async () => Response.json({ error: 'too many requests' }, { status: 429 }),
  ]) {
    const site = startSite(outage);
    assert.equal((await site.visit()).opened, true);
    mock.timers.tick(5 * MINUTE - 1);
    assert.equal((await site.visit()).opened, true);
    assert.equal(site.questions.length, 1);
    mock.timers.tick(1);
    await site.visit();
    assert.equal(site.questions.length, 2);
  }
});

test('an outage does not open a revoked site', async () => {
  const site = startSite(no);
  assert.equal((await site.visit()).opened, false);
  site.server = down;
  for (let minute = 0; minute < 10; minute++) {
    mock.timers.tick(MINUTE);
    assert.equal((await site.visit()).opened, false);
  }
});

test('a slow server costs a visitor three seconds at most, and its late answer counts', async () => {
  let answer: (response: Response) => void = () => {};
  const site = startSite(() => new Promise((done) => { answer = done; }));
  const visitor = await site.visit();
  mock.timers.tick(3 * SECOND - 1);
  await settle();
  assert.equal(visitor.opened, undefined, 'still waiting');
  mock.timers.tick(1);
  await settle();
  assert.equal(visitor.opened, true);

  // After a quiet night the server itself needs three seconds to wake up.
  assert.ok(site.patience >= 10 * SECOND);
  assert.equal(site.background.length, 1, 'the question goes on after the page has been sent');
  answer(await no());
  await settle();
  assert.equal((await site.visit()).opened, false);
  assert.equal(site.questions.length, 1);
});

test('middleware: only the admin gets into /admin, on the very first visit as well, and no license closes everything but the exceptions', async () => {
  const secret = 'test-secret-at-least-32-characters-long';
  Object.assign(process.env, { LICENSE_KEY: 'my-key', JWT_SECRET: secret });
  let server = yes;
  Object.assign(globalThis, { fetch: () => server() });
  const { default: middleware, config } = await import('../middleware');
  assert.equal(config.runtime, 'nodejs', 'the Edge runtime would forget the answer');
  const open = async (path: string, admin?: string) => {
    const request = new NextRequest(`http://localhost:3000${path}`, admin ? { headers: { cookie: `admin_token=${admin}` } } : undefined);
    const response = await middleware(request, { waitUntil() {} } as unknown as NextFetchEvent);
    return new URL(response.headers.get('location') ?? path, 'http://localhost:3000').pathname;
  };
  const token = (key: string) => new SignJWT({ role: 'admin' }).setProtectedHeader({ alg: 'HS256' }).setExpirationTime('24h').sign(new TextEncoder().encode(key));
  assert.equal(await open('/admin'), '/admin/login');
  assert.equal(await open('/admin', await token('another-secret-at-least-32-characters')), '/admin/login');
  assert.equal(await open('/admin', await token(secret)), '/admin');
  assert.equal(await open('/'), '/');

  server = no;
  mock.timers.tick(60 * MINUTE);
  await open('/');
  await settle();
  for (const path of ['/', '/cookies', '/admin', '/api/booking', '/license-required-not']) assert.equal(await open(path), '/license-required', path);
  for (const path of ['/license-required', '/admin/login', '/api/admin/login']) assert.equal(await open(path), path);
});
