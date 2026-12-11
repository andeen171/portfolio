import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/social';

export default function robots(): MetadataRoute.Robots {
  return {
    // The embedded Sanity Studio is an editor, not content.
    rules: { userAgent: '*', allow: '/', disallow: '/studio' },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
