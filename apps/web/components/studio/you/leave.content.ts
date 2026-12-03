import type { AppLocale } from '@/i18n/routing';
import type { LeaveReason } from '@ig-tracker/core';

// Offboarding copy: the "Before you go" sheet before Stripe's cancel page,
// and the optional reason before deleting the account. No pressure, no
// discounts, "Keep my plan" as easy as leaving. No em dashes.
export interface LeaveContent {
  title: string;
  body: string;
  why: string;
  reasons: Record<LeaveReason, string>;
  note: string;
  notePh: string;
  until: (date: string) => string;
  keepTitle: string;
  keep: string[];
  keepPlan: string;
  go: string;
  opening: string;
  close: string;
  failed: string;
  deleteWhy: string;
  deleteNotePh: string;
}

const en: LeaveContent = {
  title: 'Before you go',
  body: 'Tell me what didn’t work and I’ll use it to make Studio better. One tap, or skip it.',
  why: 'Why are you cancelling?',
  reasons: {
    unused: 'I didn’t use it enough',
    too_expensive: 'It costs too much',
    missing_features: 'Something I need is missing',
    too_complex: 'It was hard to use',
    low_quality: 'The coach’s advice wasn’t good enough',
    switched_service: 'I found another tool',
    other: 'Something else',
  },
  note: 'Anything to add? (optional)',
  notePh: 'What would have made you stay?',
  until: (d) => `You keep Pro AI until ${d}. Nothing renews after that.`,
  keepTitle: 'What stays on Free',
  keep: ['Your exports, saved in this browser', 'Who doesn’t follow you back, from every new export', 'Your export reminder emails, if they’re on'],
  keepPlan: 'Keep my plan',
  go: 'Continue to cancel',
  opening: 'Opening Stripe...',
  close: 'Close',
  failed: 'Stripe didn’t open. Try again in a moment.',
  deleteWhy: 'Why are you leaving? (optional)',
  deleteNotePh: 'Anything I should know? (optional)',
};

const es: LeaveContent = {
  title: 'Antes de irte',
  body: 'Cuéntame qué no funcionó y lo usaré para mejorar Studio. Un toque, o sáltalo.',
  why: '¿Por qué cancelas?',
  reasons: {
    unused: 'No lo usé lo suficiente',
    too_expensive: 'Cuesta demasiado',
    missing_features: 'Falta algo que necesito',
    too_complex: 'Era difícil de usar',
    low_quality: 'Los consejos del coach no fueron buenos',
    switched_service: 'Encontré otra herramienta',
    other: 'Otra cosa',
  },
  note: '¿Algo más? (opcional)',
  notePh: '¿Qué te habría hecho quedarte?',
  until: (d) => `Mantienes Pro AI hasta el ${d}. Después no se renueva nada.`,
  keepTitle: 'Lo que sigue en Gratis',
  keep: ['Tus exportaciones, guardadas en este navegador', 'Quién no te sigue de vuelta, en cada exportación nueva', 'Tus correos de recordatorio, si están activos'],
  keepPlan: 'Mantener mi plan',
  go: 'Continuar para cancelar',
  opening: 'Abriendo Stripe...',
  close: 'Cerrar',
  failed: 'Stripe no se abrió. Inténtalo de nuevo en un momento.',
  deleteWhy: '¿Por qué te vas? (opcional)',
  deleteNotePh: '¿Algo que deba saber? (opcional)',
};

const pt: LeaveContent = {
  title: 'Antes de você ir',
  body: 'Me conte o que não funcionou e eu uso isso para melhorar o Studio. Um toque, ou pule.',
  why: 'Por que você está cancelando?',
  reasons: {
    unused: 'Não usei o suficiente',
    too_expensive: 'Custa caro demais',
    missing_features: 'Falta algo que eu preciso',
    too_complex: 'Foi difícil de usar',
    low_quality: 'Os conselhos do coach não foram bons',
    switched_service: 'Encontrei outra ferramenta',
    other: 'Outra coisa',
  },
  note: 'Quer acrescentar algo? (opcional)',
  notePh: 'O que teria feito você ficar?',
  until: (d) => `Você mantém o Pro AI até ${d}. Nada é renovado depois disso.`,
  keepTitle: 'O que continua no Grátis',
  keep: ['Suas exportações, salvas neste navegador', 'Quem não segue você de volta, em cada nova exportação', 'Seus e-mails de lembrete, se estiverem ligados'],
  keepPlan: 'Manter meu plano',
  go: 'Continuar para cancelar',
  opening: 'Abrindo o Stripe...',
  close: 'Fechar',
  failed: 'O Stripe não abriu. Tente de novo em instantes.',
  deleteWhy: 'Por que você está saindo? (opcional)',
  deleteNotePh: 'Algo que eu deva saber? (opcional)',
};

const CONTENT: Record<AppLocale, LeaveContent> = { en, es, pt };
export const getLeaveContent = (locale: AppLocale): LeaveContent => CONTENT[locale] ?? en;
