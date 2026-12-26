import { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/app-url';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/admin/',
    },
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  };
}
