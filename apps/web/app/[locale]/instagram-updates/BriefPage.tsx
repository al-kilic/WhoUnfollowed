import '@/styles/home-base.css';
import '@/styles/home-page.css';
import '@/styles/pillar.css';
import type { Metadata } from 'next';
import Image from 'next/image';
import { Link, getPathname } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { localizedSeo } from '@/i18n/seoPolicy';
import { OG_LOCALE, ogAlternateLocales } from '@/i18n/ogLocale';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';
import { Ic } from '@/components/home/icons';
import { parseBlocks, renderInline, type Block } from '@/lib/miniMarkdown';
import { getBrief, listBriefDates } from '@/lib/briefs';
import type { BriefImages } from '@/lib/briefCards';
import { formatBriefDate, getUpdatesPageContent } from './content';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://whounfollowed.co';
export const UPDATES_PATH = '/instagram-updates';
const pathFor = (date: string | null) => (date ? `${UPDATES_PATH}/${date}` : UPDATES_PATH);

// The free General edition only: includeNiches is always false here, so paid
// editions never reach this page.
async function load(locale: AppLocale, date: string | null) {
  const dates = await listBriefDates();
  const d = date ?? dates[0] ?? null;
  const brief = d && dates.includes(d) ? await getBrief(d, locale, false) : null;
  const general = brief?.editions.find((e) => e.id === 'general' && e.markdown);
  const blocks = general?.markdown ? parseBlocks(general.markdown) : [];
  const first = blocks[0];
  const title = first?.kind === 'h1' ? first.text : null;
  const niches = brief?.editions.filter((e) => e.id !== 'general').map((e) => e.name) ?? [];
  return { dates, date: d, blocks: title ? blocks.slice(1) : blocks, title, niches, images: general?.images ?? null };
}

// A description for one dated brief, built from its own news: the bold lead
// of each item in the first list ("**You can now edit a Story.** ..."), so
// each week's page has its own description instead of the archive page's.
function briefDescription(blocks: Block[], lead: string): string | null {
  const list = blocks.find((b): b is Extract<Block, { kind: 'ul' | 'ol' }> => b.kind === 'ul' || b.kind === 'ol');
  const heads = (list?.items ?? [])
    .map((item) => /^\*\*(.+?)\*\*/.exec(item)?.[1]?.trim())
    .filter((h): h is string => Boolean(h))
    .map((h) => (/[.!?]$/.test(h) ? h : `${h}.`));
  if (!heads.length) return null;
  let out = `${lead}:`;
  for (const h of heads) {
    if (out.length + h.length + 1 > 160 && out.endsWith('.')) break;
    out += ` ${h}`;
  }
  return out;
}

export async function briefMetadata(locale: AppLocale, date: string | null): Promise<Metadata> {
  const c = getUpdatesPageContent(locale);
  const b = date ? await load(locale, date) : null;
  const dated = Boolean(date && b?.title);
  // A dated brief's headline is unique on its own; the date stays on the page.
  const pageTitle = dated && b?.title ? b.title : c.meta.title;
  const description = (dated && b?.date && briefDescription(b.blocks, c.weekOf.replace('{date}', formatBriefDate(b.date, locale)))) || c.meta.description;
  const canonical = getPathname({ href: pathFor(date), locale });
  const seo = localizedSeo(pathFor(date), locale);
  return {
    title: dated ? { absolute: pageTitle } : pageTitle,
    description,
    ...seo,
    alternates: { ...seo.alternates, types: { 'application/rss+xml': `${SITE_URL}/feeds/instagram-updates.xml` } },
    openGraph: { type: 'article', title: pageTitle, description, url: `${SITE_URL}${canonical}`, locale: OG_LOCALE[locale], alternateLocale: ogAlternateLocales(locale), images: [{ url: `/og/updates/${locale}`, width: 1200, height: 630, alt: c.meta.title }] },
    twitter: { title: pageTitle, description, images: [`/og/updates/${locale}`] },
  };
}

// The latest brief (date null) or one dated brief. Returns null when that
// date has no brief, so the route can 404.
export async function BriefPage({ locale, date }: { locale: AppLocale; date: string | null }) {
  const c = getUpdatesPageContent(locale);
  const b = await load(locale, date);
  if (date && !b.title) return null;
  const canonical = `${SITE_URL}${getPathname({ href: pathFor(date), locale })}`;
  const when = b.date ? c.weekOf.replace('{date}', formatBriefDate(b.date, locale)) : '';
  const jsonLd = b.date && b.title ? {
    '@context': 'https://schema.org', '@type': 'Article', headline: b.title,
    description: briefDescription(b.blocks, c.weekOf.replace('{date}', formatBriefDate(b.date, locale))) ?? c.meta.description,
    datePublished: b.date, dateModified: b.date, inLanguage: locale, mainEntityOfPage: canonical,
    author: { '@type': 'Person', name: 'Alan Kilic', url: `${SITE_URL}/author/alan-kilic` },
    publisher: { '@id': `${SITE_URL}/#organization` },
  } : null;
  const older = b.dates.filter((d) => d !== b.date).slice(0, 12);

  return (
    <div className="hm hm-page pl">
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
      <SiteHeader />
      <main>
        <section className="wrap pl-hero">
          <span className="lab">{c.eyebrow}</span>
          {date
            ? <h1>{b.title}<span className="pl-h1sub">{when}</span></h1>
            : <h1>{c.h1}<span className="pl-h1sub">{when}</span></h1>}
          <p className="pl-lead">{c.intro}</p>
        </section>

        <section className="wrap pl-sec pl-brief">
          {!b.title && <p className="pl-p">{c.empty}</p>}
          {!date && b.title && <div className="pl-head"><h2>{b.title}</h2></div>}
          {b.title && <HeroPhotos images={b.images} />}
          {b.blocks.map((block, i) => <BlockView key={i} block={block} photos={i === newsIndex(b.blocks) ? b.images?.news : undefined} />)}
        </section>

        {b.niches.length > 0 && (
          <section className="wrap pl-final gl">
            <h2>{c.nicheH}</h2>
            <p>{c.nicheBody.replace('{niches}', b.niches.join(', '))}</p>
            <div className="pl-ctas">
              <Link className="btn pri" href="/instagram-coach">{c.nicheCta}<Ic n="arrow" s={14} /></Link>
              <Link className="btn sec" href="/#upload">{c.uploadCta}</Link>
            </div>
          </section>
        )}

        {older.length > 0 && (
          <section className="wrap pl-sec">
            <div className="pl-head"><h2>{c.archiveH}</h2></div>
            <div className="pl-links">
              {older.map((d) => <Link key={d} href={pathFor(d)} className="gl">{c.weekOf.replace('{date}', formatBriefDate(d, locale))}<Ic n="arrow" s={13} /></Link>)}
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

// The week's photos (images.json), the same ones Studio and the email show.
// Briefs from before the photos started have none and stay text only.
function HeroPhotos({ images }: { images: BriefImages | null }) {
  const hero = images?.hero.slice(0, 3) ?? [];
  if (hero.length === 0) return null;
  return (
    <div className="pl-bphotos" aria-hidden="true">
      {hero.map((src, i) => <Image key={src} src={src} alt="" width={480} height={600} sizes="(max-width: 760px) 33vw, 250px" priority={i === 0} />)}
    </div>
  );
}

// The first list is "This week": its items line up with images.json news.
function newsIndex(blocks: Block[]): number {
  return blocks.findIndex((x) => x.kind === 'ul' || x.kind === 'ol');
}

function BlockView({ block, photos }: { block: Block; photos?: (string | null)[] | undefined }) {
  switch (block.kind) {
    case 'ul':
      if (photos?.some(Boolean)) {
        return (
          <ul className="pl-bnews">
            {block.items.map((item, i) => {
              const src = photos[i];
              return <li key={i}>{src ? <Image src={src} alt="" width={480} height={600} sizes="120px" aria-hidden="true" /> : <span />}<div>{renderInline(item)}</div></li>;
            })}
          </ul>
        );
      }
      return <ul>{block.items.map((item, i) => <li key={i}>{renderInline(item)}</li>)}</ul>;
    case 'ol': return <ol>{block.items.map((item, i) => <li key={i}>{renderInline(item)}</li>)}</ol>;
    case 'p': return <p>{renderInline(block.text)}</p>;
    case 'h3': return <h3>{renderInline(block.text)}</h3>;
    default: return <h2>{renderInline(block.text)}</h2>;
  }
}
