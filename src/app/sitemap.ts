import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';

export const dynamic = 'force-dynamic';

const KOLLECTIVE_HOSTS = new Set([
  'thekollectivehospitality.com',
  'www.thekollectivehospitality.com',
]);

const INNER_CIRCLE_HOSTS = new Set([
  'innercircle.thekollectivehospitality.com',
  'houstatlantavegas.com',
  'www.houstatlantavegas.com',
]);

function requestHost() {
  return (headers().get('host') || '').split(':')[0].toLowerCase();
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const host = requestHost();
  const isInnerCircle = INNER_CIRCLE_HOSTS.has(host);
  const isKollective = KOLLECTIVE_HOSTS.has(host);
  const site = isInnerCircle
    ? 'https://innercircle.thekollectivehospitality.com'
    : isKollective
      ? 'https://thekollectivehospitality.com'
      : 'https://doctordorsey.com';

  if (isInnerCircle) {
    return [
      { url: site, lastModified: now, changeFrequency: 'weekly', priority: 1 },
      { url: `${site}/revenue-review`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
      { url: `${site}/brief`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    ];
  }

  const routes = isKollective
    ? ['', '/companies', '/events', '/shop', '/access', '/team', '/privacy', '/terms', '/sms-consent']
    : ['', '/author/dr-dorsey', '/companies', '/events', '/consult', '/shop', '/access', '/insights', '/insights/shared-infrastructure-independent-brands', '/press', '/privacy'];
  return routes.map(path => ({url:site+path, priority:path ? 0.8 : 1}));
}
