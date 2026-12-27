'use client';

import { getCoachContent } from '@/components/studio/coach/core/content';
import { useStudio } from '../StudioContext';

// While the Pro AI state loads; if it fails, a retry instead of waiting forever.
export function CoachWait() {
  const { coach, locale } = useStudio();
  const c = getCoachContent(locale);
  const t = {
    en: { failed: 'Your coach didn’t load. Check your connection.', retry: 'Try again' },
    es: { failed: 'Tu coach no cargó. Revisa tu conexión.', retry: 'Reintentar' },
    pt: { failed: 'Seu coach não carregou. Verifique sua conexão.', retry: 'Tentar de novo' },
  }[locale];
  if (coach.failed) {
    return (
      <div role="alert" className="s-row" style={{ gap: 10, flexWrap: 'wrap' }}>
        <span className="s-sub-t">{t.failed}</span>
        <button type="button" className="s-btn sec" onClick={() => void coach.reload()}>{t.retry}</button>
      </div>
    );
  }
  return <p role="status" className="s-sub-t" style={{ fontSize: 14 }}>{coach.activating ? c.activating : c.working}</p>;
}
