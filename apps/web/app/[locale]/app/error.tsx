'use client';

import { Link } from '@/i18n/navigation';
import { useStudio } from '@/components/studio/StudioContext';

// A page that broke keeps the Studio around it: retry, or go to Today.
export default function StudioError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { locale } = useStudio();
  const t = {
    en: { title: 'This page didn’t load', body: 'Your exports are still saved in this browser.', retry: 'Try again', home: 'Go to Today' },
    es: { title: 'Esta página no cargó', body: 'Tus exportaciones siguen guardadas en este navegador.', retry: 'Reintentar', home: 'Ir a Hoy' },
    pt: { title: 'Esta página não carregou', body: 'Suas exportações continuam salvas neste navegador.', retry: 'Tentar de novo', home: 'Ir para Hoje' },
  }[locale];
  return (
    <section className="s-card s-pad s-col" style={{ gap: 10 }} role="alert">
      <h1 style={{ fontSize: 18, margin: 0 }}>{t.title}</h1>
      <p className="s-sub-t" style={{ margin: 0, fontSize: 14 }}>{t.body}</p>
      <div className="s-row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="s-btn" onClick={reset}>{t.retry}</button>
        <Link href="/app/today" className="s-btn sec">{t.home}</Link>
      </div>
    </section>
  );
}
