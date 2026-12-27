'use client';

import { useStudio } from './StudioContext';

const COPY = {
  en: { load: 'This didn’t load. Check your connection.', save: 'That didn’t save. Try again.', retry: 'Try again' },
  es: { load: 'Esto no cargó. Revisa tu conexión.', save: 'No se guardó. Vuelve a intentarlo.', retry: 'Reintentar' },
  pt: { load: 'Isto não carregou. Verifique sua conexão.', save: 'Não foi salvo. Tente de novo.', retry: 'Tentar de novo' },
};

// A request that failed says so where the person is looking, with a retry when
// one makes sense.
export function Failed({ kind = 'save', onRetry }: { kind?: 'load' | 'save'; onRetry?: () => void }) {
  const { locale } = useStudio();
  const t = COPY[locale];
  return (
    <div role="alert" className="s-row" style={{ gap: 10, flexWrap: 'wrap' }}>
      <span style={{ fontSize: 13, color: 'var(--bad)' }}>{t[kind]}</span>
      {onRetry && <button type="button" className="s-btn sec" onClick={onRetry}>{t.retry}</button>}
    </div>
  );
}
