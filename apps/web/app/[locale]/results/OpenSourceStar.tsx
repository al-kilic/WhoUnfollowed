'use client';

import { T } from '@/components/landing/tokens';
import { GITHUB } from '@/components/site/header/links';
import { Events, track } from '@/lib/analytics';
import type { AppLocale } from '@/i18n/routing';

// A quiet ask on the results page, right after the user got value: the code is
// public, and a GitHub star helps other people find a tool that never asks for
// a password. One line, no pop-up, no counter.
interface OpenSourceStarContent { text: string; cta: string }

const CONTENT: Record<AppLocale, OpenSourceStarContent> = {
  en: {
    text: 'WhoUnfollowed is open source, so anyone can check that your file never leaves this tab. If it helped, a star on GitHub helps other people find it.',
    cta: 'Star on GitHub',
  },
  es: {
    text: 'WhoUnfollowed es de código abierto, así que cualquiera puede comprobar que tu archivo nunca sale de esta pestaña. Si te sirvió, una estrella en GitHub ayuda a que otros lo encuentren.',
    cta: 'Dar una estrella en GitHub',
  },
  pt: {
    text: 'O WhoUnfollowed é de código aberto, então qualquer pessoa pode conferir que seu arquivo nunca sai desta aba. Se ajudou, uma estrela no GitHub ajuda outras pessoas a encontrá-lo.',
    cta: 'Dar uma estrela no GitHub',
  },
};

export function OpenSourceStar({ locale }: { locale: AppLocale }) {
  const c = CONTENT[locale];
  return (
    <p style={{ marginTop: 24, fontSize: 13, lineHeight: 1.6, color: T.inkDim, maxWidth: 620 }}>
      {c.text}{' '}
      <a
        href={GITHUB}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track(Events.githubStarClick, { placement: 'results' })}
        style={{ color: T.tealLight, fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap' }}
      >
        ★ {c.cta} ↗
      </a>
    </p>
  );
}
