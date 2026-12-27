import type { LeftClue } from '@ig-tracker/core';
import type { AppLocale } from '@/i18n/routing';

export interface WhyLeftContent {
  window: (from: string, to: string) => string;
  total: (n: number) => string;
  none: string;
  clues: Record<LeftClue, { label: string; line: string }>;
  all: string;
  limits: string;
  cameBack: (n: number) => string;
  lock: string;
  followed: (when: string) => string;
  starred: string;
  deactivated: string;
  markDeactivated: string;
  needTwoTitle: string;
  needTwoBody: string;
  upload: string;
  howTo: string;
  more: string;
}

const EN: WhyLeftContent = {
  window: (a, b) => `Between your ${a} and ${b} exports`,
  total: (n) => (n === 1 ? '1 person unfollowed you' : `${n.toLocaleString('en')} people unfollowed you`),
  none: 'Nobody left between these two exports.',
  clues: {
    youUnfollowed: { label: 'You unfollowed them too', line: 'You no longer follow them either.' },
    followForFollow: { label: 'Likely follow-for-follow', line: 'You followed each other within a week, and they were gone within three months.' },
    shortStay: { label: 'Short stay', line: 'They followed less than a month before your earlier export.' },
    mutual: { label: 'You still follow them', line: 'They followed you, and you still follow them.' },
    oneSided: { label: 'You never followed them', line: 'They followed you, you did not follow them back.' },
  },
  all: 'All',
  limits: 'Exports have no unfollow date and no reason. These are clues from follow dates and your two lists, worked out in this browser.',
  cameBack: (n) => (n === 1 ? '1 account missing here came back in a later export, so it is not counted.' : `${n} accounts missing here came back in a later export, so they are not counted.`),
  lock: 'The counts are yours to see. Who is behind each one comes with Pro AI.',
  followed: (when) => `Followed you in ${when}`,
  starred: 'Starred',
  deactivated: 'Deactivated',
  markDeactivated: 'Mark as deactivated',
  needTwoTitle: 'One more export and this fills in',
  needTwoBody: 'Seeing who left takes two exports. Download a new one in a few weeks and add it here.',
  upload: 'Add an export',
  howTo: 'How to get your export',
  more: 'Show more',
};

const ES: WhyLeftContent = {
  window: (a, b) => `Entre tus exportaciones del ${a} y del ${b}`,
  total: (n) => (n === 1 ? '1 persona te dejó de seguir' : `${n.toLocaleString('es')} personas te dejaron de seguir`),
  none: 'Nadie se fue entre estas dos exportaciones.',
  clues: {
    youUnfollowed: { label: 'Tú también la dejaste', line: 'Tampoco la sigues ya.' },
    followForFollow: { label: 'Probable follow por follow', line: 'Os seguisteis con menos de una semana de diferencia y se fue antes de tres meses.' },
    shortStay: { label: 'Estancia corta', line: 'Te siguió menos de un mes antes de tu exportación anterior.' },
    mutual: { label: 'Aún la sigues', line: 'Te seguía y tú la sigues todavía.' },
    oneSided: { label: 'Nunca la seguiste', line: 'Te seguía y no la seguías de vuelta.' },
  },
  all: 'Todas',
  limits: 'Las exportaciones no traen fecha ni motivo del unfollow. Son pistas sacadas de las fechas de seguimiento y de tus dos listas, calculadas en este navegador.',
  cameBack: (n) => (n === 1 ? '1 cuenta que falta aquí volvió en una exportación posterior, así que no se cuenta.' : `${n} cuentas que faltan aquí volvieron en una exportación posterior, así que no se cuentan.`),
  lock: 'Las cifras puedes verlas. Quién está detrás de cada una llega con Pro AI.',
  followed: (when) => `Te siguió en ${when}`,
  starred: 'Con estrella',
  deactivated: 'Desactivada',
  markDeactivated: 'Marcar como desactivada',
  needTwoTitle: 'Con una exportación más se completa',
  needTwoBody: 'Para ver quién se fue hacen falta dos exportaciones. Descarga una nueva en unas semanas y añádela aquí.',
  upload: 'Añadir exportación',
  howTo: 'Cómo obtener tu exportación',
  more: 'Ver más',
};

const PT: WhyLeftContent = {
  window: (a, b) => `Entre suas exportações de ${a} e de ${b}`,
  total: (n) => (n === 1 ? '1 pessoa deixou de seguir você' : `${n.toLocaleString('pt')} pessoas deixaram de seguir você`),
  none: 'Ninguém saiu entre essas duas exportações.',
  clues: {
    youUnfollowed: { label: 'Você também deixou', line: 'Você também não segue mais.' },
    followForFollow: { label: 'Provável segue de volta', line: 'Vocês se seguiram com menos de uma semana de diferença e a pessoa saiu em menos de três meses.' },
    shortStay: { label: 'Passagem curta', line: 'Começou a seguir menos de um mês antes da sua exportação anterior.' },
    mutual: { label: 'Você ainda segue', line: 'Seguia você e você continua seguindo.' },
    oneSided: { label: 'Você nunca seguiu', line: 'Seguia você e você não seguia de volta.' },
  },
  all: 'Todas',
  limits: 'As exportações não trazem data nem motivo do unfollow. São pistas tiradas das datas e das suas duas listas, calculadas neste navegador.',
  cameBack: (n) => (n === 1 ? '1 conta que falta aqui voltou em uma exportação posterior, então não entra na conta.' : `${n} contas que faltam aqui voltaram em uma exportação posterior, então não entram na conta.`),
  lock: 'Os números você pode ver. Quem está por trás de cada um vem com o Pro AI.',
  followed: (when) => `Seguiu você em ${when}`,
  starred: 'Com estrela',
  deactivated: 'Desativada',
  markDeactivated: 'Marcar como desativada',
  needTwoTitle: 'Com mais uma exportação isto se preenche',
  needTwoBody: 'Para ver quem saiu são necessárias duas exportações. Baixe uma nova em algumas semanas e adicione aqui.',
  upload: 'Adicionar exportação',
  howTo: 'Como obter sua exportação',
  more: 'Ver mais',
};

export function getWhyLeftContent(locale: AppLocale): WhyLeftContent {
  return locale === 'es' ? ES : locale === 'pt' ? PT : EN;
}
