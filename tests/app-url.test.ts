import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { getSiteUrl } from '../lib/app-url';
import { defaultContent } from '../lib/default-content';
import { moduleLoader } from './helpers/load-module';

const saved = process.env.NEXT_PUBLIC_APP_URL;
beforeEach(() => { process.env.NEXT_PUBLIC_APP_URL = 'https://my-site.test/'; });
afterEach(() => {
  if (saved === undefined) delete process.env.NEXT_PUBLIC_APP_URL;
  else process.env.NEXT_PUBLIC_APP_URL = saved;
});

test('the address comes from the admin panel, otherwise from NEXT_PUBLIC_APP_URL', () => {
  assert.equal(getSiteUrl(' https://www.my-site.test/ '), 'https://www.my-site.test');
  for (const nothing of [undefined, defaultContent.meta.siteUrl, ' ', 'my-site.test', 'https://', 'https://example.com', 'https://example.com/']) {
    assert.equal(getSiteUrl(nothing), 'https://my-site.test', String(nothing));
  }
  delete process.env.NEXT_PUBLIC_APP_URL;
  assert.equal(getSiteUrl(), 'http://localhost:3000');
});

test('pages, sitemap.xml and robots.txt name this site', async () => {
  // An address without https:// in the admin panel used to break every page, the sign-in page included.
  for (const siteUrl of [defaultContent.meta.siteUrl, 'my-site.test']) {
    const load = moduleLoader({
      '@/lib/content': { getSiteContent: async () => ({ ...defaultContent, meta: { ...defaultContent.meta, siteUrl } }) },
      '@/components/ui/CookieBanner': {},
      'next/font/google': { Inter: () => ({}), Playfair_Display: () => ({}) },
      './globals.css': {},
    });
    const { generateMetadata } = load('app/layout.tsx') as { generateMetadata: () => Promise<{ metadataBase: URL; openGraph: { url: string } }> };
    const metadata = await generateMetadata();
    assert.equal(metadata.metadataBase.href, 'https://my-site.test/');
    assert.equal(metadata.openGraph.url, 'https://my-site.test');
    const { default: sitemap } = load('app/sitemap.ts') as { default: () => Promise<Array<{ url: string }>> };
    assert.deepEqual((await sitemap()).map((page) => page.url), ['https://my-site.test']);
    const { default: robots } = load('app/robots.ts') as { default: () => { sitemap: string } };
    assert.equal(robots().sitemap, 'https://my-site.test/sitemap.xml');
  }
});
