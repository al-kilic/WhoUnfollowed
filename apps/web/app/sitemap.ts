import type { MetadataRoute } from 'next';
import { BLOG_POSTS } from './blog/posts';
import { COMPARISONS } from './compare/comparisons';
import { routing } from '@/i18n/routing';
import { getPathname } from '@/i18n/navigation';
import { listBriefDates } from '@/lib/briefs';
import { shownLastModified } from './sitemapDates';
import { STUDY_DATE } from './research/instagram-unfollower-apps/data';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://whounfollowed.co';

// Paths that exist in all three locales — mirrors i18n/localizedPaths.ts
// (kept as a separate list here because each entry also needs a priority and
// changeFrequency, which that shared list doesn't carry). Each gets one
// sitemap entry per locale, all sharing the same reciprocal hreflang
// alternates block.
const LOCALIZED_STATIC_PAGES: Array<{
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
}> = [
  { path: '/', priority: 1, changeFrequency: 'weekly' },
  { path: '/pricing', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/compare', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/what-is-whounfollowed', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/how-to-export', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/instagram', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/instagram-coach', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/instagram-updates', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/threads', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/tiktok', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/about', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/contact', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/accessibility', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/privacy', priority: 0.4, changeFrequency: 'monthly' },
  { path: '/terms', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/cookies', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/refund', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/changelog', priority: 0.4, changeFrequency: 'weekly' },
];

// Still English-only: not yet migrated under app/[locale].
const STATIC_PAGES: Array<{
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
}> = [
  { path: '/blog', priority: 0.6, changeFrequency: 'weekly' },
  { path: '/author/alan-kilic', priority: 0.4, changeFrequency: 'monthly' },
  { path: '/research/instagram-unfollower-apps', priority: 0.8, changeFrequency: 'monthly' },
];

// A post's last real change: its updated date, else its publish date.
function postDate(post: (typeof BLOG_POSTS)[number]): Date | undefined {
  // Noon UTC so the day doesn't shift with the server's time zone.
  const d = new Date(`${post.updated ?? post.date} 12:00 UTC`);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const briefDates = await listBriefDates();
  // Pages whose content is a list of dated items change when the newest item does.
  const newestPost = BLOG_POSTS.map(postDate).filter((d): d is Date => Boolean(d)).sort((a, b) => b.getTime() - a.getTime())[0];
  const LISTING_DATES: Record<string, Date | undefined> = {
    '/blog': newestPost,
    '/author/alan-kilic': newestPost,
    '/research/instagram-unfollower-apps': new Date(`${STUDY_DATE}T12:00:00Z`),
    '/compare': new Date(`${COMPARISONS.map((c) => c.updated).sort().at(-1)}T12:00:00Z`),
    '/instagram-updates': briefDates[0] ? new Date(`${briefDates[0]}T12:00:00Z`) : undefined,
  };

  const localizedEntries: MetadataRoute.Sitemap = LOCALIZED_STATIC_PAGES.flatMap((page) => {
    const languages = Object.fromEntries(
      routing.locales.map((l) => [l, `${SITE_URL}${getPathname({ href: page.path, locale: l })}`]),
    );
    const lastModified = shownLastModified(page.path) ?? LISTING_DATES[page.path];
    return routing.locales.map((locale) => ({
      url: `${SITE_URL}${getPathname({ href: page.path, locale })}`,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: page.changeFrequency,
      priority: page.priority,
      alternates: { languages },
    }));
  });

  const staticEntries: MetadataRoute.Sitemap = STATIC_PAGES.map((page) => ({
    url: `${SITE_URL}${page.path}`,
    ...(LISTING_DATES[page.path] ? { lastModified: LISTING_DATES[page.path] } : {}),
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));

  const blogEntries: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => {
    return {
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: postDate(post),
      changeFrequency: 'monthly',
      priority: 0.7,
    };
  });

  const compareEntries: MetadataRoute.Sitemap = COMPARISONS.flatMap((comparison) => {
    const languages = Object.fromEntries(
      routing.locales.map((l) => [l, `${SITE_URL}${getPathname({ href: `/compare/${comparison.slug}`, locale: l })}`]),
    );
    return routing.locales.map((locale) => ({
      url: `${SITE_URL}${getPathname({ href: `/compare/${comparison.slug}`, locale })}`,
      lastModified: new Date(`${comparison.updated}T12:00:00Z`),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
      alternates: { languages },
    }));
  });

  // One dated page per weekly brief, in every language.
  const briefEntries: MetadataRoute.Sitemap = briefDates.flatMap((date) => {
    const href = `/instagram-updates/${date}`;
    const languages = Object.fromEntries(routing.locales.map((l) => [l, `${SITE_URL}${getPathname({ href, locale: l })}`]));
    return routing.locales.map((locale) => ({
      url: `${SITE_URL}${getPathname({ href, locale })}`,
      lastModified: new Date(`${date}T12:00:00Z`),
      changeFrequency: 'yearly' as const,
      priority: 0.5,
      alternates: { languages },
    }));
  });

  return [...localizedEntries, ...staticEntries, ...blogEntries, ...compareEntries, ...briefEntries];
}
