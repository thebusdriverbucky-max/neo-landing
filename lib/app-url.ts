// "Site URL" of a site whose owner has not changed it since an older version.
const EXAMPLE = 'https://example.com';

/**
 * Public address of the site without a trailing slash: "Site URL" from the admin
 * panel, otherwise NEXT_PUBLIC_APP_URL. Anything that is not an address is
 * skipped: "mysite.com" without https:// would break every page.
 */
export function getSiteUrl(fromAdmin = ''): string {
  for (const value of [fromAdmin, process.env.NEXT_PUBLIC_APP_URL ?? '']) {
    const address = value.trim().replace(/\/+$/, '');
    if (address !== EXAMPLE && /^https?:\/\/\S+$/i.test(address) && URL.canParse(address)) return address;
  }
  return 'http://localhost:3000';
}
