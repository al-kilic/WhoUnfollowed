import type { AppLocale } from '@/i18n/routing';

// The box beside the /instagram-coach headline: three things the coach does,
// each on a made-up account. The reminders shown are the ones we send: posting
// days, a new export after two weeks (lib/wrap/schedule.ts) and goal check-ins.
export interface CoachTryContent {
  tabs: { ask: string; create: string; remind: string };
  titles: { ask: string; create: string; remind: string };
  hooks: string[];
  caption: string;
  reminders: { icon: 'bell' | 'mail' | 'chart'; when: string; t: string; b: string }[];
}

const TRY: Record<AppLocale, CoachTryContent> = {
  en: {
    tabs: { ask: 'Ask', create: 'Create', remind: 'Reminders' },
    titles: { ask: 'Ask about your own account', create: 'Pick a first line, get the caption', remind: 'It tells you when it is time' },
    hooks: ['My Sintra roll came out green. Here is the fix.', 'Check this before you load your next roll.', 'I ruined 36 photos so you don\'t have to.'],
    caption: 'I left the roll in a hot car and the colours shifted. Swipe for the before and after. Which one would you keep?',
    reminders: [
      { icon: 'bell', when: 'Thu 18:00', t: 'Time to post your carousel', b: 'Your caption is ready.' },
      { icon: 'mail', when: 'After 2 weeks', t: 'Time to check who left', b: 'Upload a new export to see the names.' },
      { icon: 'chart', when: 'Sunday', t: '1,204 of 1,500 followers', b: 'How close you are to your goal.' },
    ],
  },
  es: {
    tabs: { ask: 'Preguntar', create: 'Crear', remind: 'Avisos' },
    titles: { ask: 'Pregunta sobre tu propia cuenta', create: 'Elige la primera línea y recibe el texto', remind: 'Te avisa cuando toca' },
    hooks: ['Mi carrete de Sintra salió verde. Así lo arreglé.', 'Revisa esto antes de cargar tu próximo carrete.', 'Arruiné 36 fotos para que tú no lo hagas.'],
    caption: 'Dejé el carrete en un coche al sol y los colores cambiaron. Desliza para ver el antes y el después. ¿Con cuál te quedas?',
    reminders: [
      { icon: 'bell', when: 'Jue 18:00', t: 'Hora de publicar tu carrusel', b: 'El texto está listo.' },
      { icon: 'mail', when: 'A las 2 semanas', t: 'Hora de ver quién se fue', b: 'Sube una nueva exportación y ve los nombres.' },
      { icon: 'chart', when: 'Domingo', t: '1204 de 1500 seguidores', b: 'Lo cerca que estás de tu meta.' },
    ],
  },
  pt: {
    tabs: { ask: 'Perguntar', create: 'Criar', remind: 'Lembretes' },
    titles: { ask: 'Pergunte sobre a sua própria conta', create: 'Escolha a primeira linha e receba a legenda', remind: 'Ele avisa quando é a hora' },
    hooks: ['Meu filme de Sintra saiu verde. Veja como resolvi.', 'Confira isto antes de colocar o próximo filme.', 'Estraguei 36 fotos para você não estragar as suas.'],
    caption: 'Deixei o filme num carro quente e as cores mudaram. Deslize para ver o antes e o depois. Com qual você ficaria?',
    reminders: [
      { icon: 'bell', when: 'Qui 18:00', t: 'Hora de postar seu carrossel', b: 'A legenda está pronta.' },
      { icon: 'mail', when: 'Após 2 semanas', t: 'Hora de ver quem saiu', b: 'Envie uma nova exportação e veja os nomes.' },
      { icon: 'chart', when: 'Domingo', t: '1.204 de 1.500 seguidores', b: 'Quão perto você está da sua meta.' },
    ],
  },
};

export const getCoachTry = (locale: AppLocale): CoachTryContent => TRY[locale];
