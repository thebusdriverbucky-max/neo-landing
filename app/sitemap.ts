import { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/app-url';
import { getSiteContent } from '@/lib/content';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await getSiteContent();
  const siteUrl = getSiteUrl(content.meta?.siteUrl);

  return [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
  ];
}
