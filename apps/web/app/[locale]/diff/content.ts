import type { AppLocale } from '@/i18n/routing';

export interface DiffContent {
  loading: string;
  loadingSnapshots: string;
  missingIds: string;
  notFound: string;
  failedToLoad: string;
  platformMismatch: string;
  backToHistory: string;
  historyNav: string;
  eyebrow: string;
  headlineTemplate: (days: number) => string;
  statUnfollowedYou: string;
  statNewFollowers: string;
  statYouUnfollowed: string;
  statNetChange: string;
  lostFollowersTitle: string;
  lostFollowersLabel: string;
  lostFollowersEmpty: string;
  newFollowersTitle: string;
  newFollowersLabel: string;
  newFollowersEmpty: string;
  missingTitle: string;
  missingLabel: string;
  missingNote: string;
  youUnfollowedTitle: string;
  youUnfollowedLabel: string;
  youUnfollowedEmpty: string;
  newFollowingTitle: string;
  newFollowingLabel: string;
  newFollowingEmpty: string;
}

const EN: DiffContent = {
  loading: 'Loading…',
  loadingSnapshots: 'Loading snapshots…',
  missingIds: 'Pick two exports in History to compare them.',
  notFound: 'One of these exports is no longer saved in this browser. Pick two others in History.',
  failedToLoad: 'Could not open these exports. Try again from History.',
  platformMismatch: 'These snapshots are from different apps (Instagram and Threads). Pick two from the same one to compare.',
  backToHistory: '← Back to history',
  historyNav: '← History',
  eyebrow: 'SNAPSHOT COMPARISON',
  headlineTemplate: (days) => `${days} day${days !== 1 ? 's' : ''} of changes.`,
  statUnfollowedYou: 'Unfollowed you',
  statNewFollowers: 'New followers',
  statYouUnfollowed: 'You unfollowed',
  statNetChange: 'Net change',
  lostFollowersTitle: 'Who unfollowed you',
  lostFollowersLabel: 'Lost followers',
  lostFollowersEmpty: 'Nobody unfollowed you in this period.',
  newFollowersTitle: 'New followers',
  newFollowersLabel: 'Gained',
  newFollowersEmpty: 'No new followers in this period.',
  missingTitle: 'Instagram left them out',
  missingLabel: 'Still following',
  missingNote: "Instagram's export sometimes leaves out people who still follow you. These accounts were missing from one export but kept their original follow date, so they aren't counted as unfollows or new followers.",
  youUnfollowedTitle: 'You unfollowed',
  youUnfollowedLabel: 'You dropped',
  youUnfollowedEmpty: "You didn't unfollow anyone in this period.",
  newFollowingTitle: 'You started following',
  newFollowingLabel: 'New following',
  newFollowingEmpty: "You didn't follow anyone new in this period.",
};

const ES: DiffContent = {
  loading: 'Cargando…',
  loadingSnapshots: 'Cargando snapshots…',
  missingIds: 'Elige dos exportaciones en el historial para compararlas.',
  notFound: 'Una de estas exportaciones ya no está guardada en este navegador. Elige otras dos en el historial.',
  failedToLoad: 'No pudimos abrir estas exportaciones. Inténtalo de nuevo desde el historial.',
  platformMismatch: 'Estos snapshots son de apps distintas (Instagram y Threads). Elige dos de la misma para compararlos.',
  backToHistory: '← Volver al historial',
  historyNav: '← Historial',
  eyebrow: 'COMPARACIÓN DE SNAPSHOTS',
  headlineTemplate: (days) => `${days} día${days !== 1 ? 's' : ''} de cambios.`,
  statUnfollowedYou: 'Te dejaron de seguir',
  statNewFollowers: 'Nuevos seguidores',
  statYouUnfollowed: 'Dejaste de seguir',
  statNetChange: 'Cambio neto',
  lostFollowersTitle: 'Quién te dejó de seguir',
  lostFollowersLabel: 'Seguidores perdidos',
  lostFollowersEmpty: 'Nadie te dejó de seguir en este periodo.',
  newFollowersTitle: 'Nuevos seguidores',
  newFollowersLabel: 'Ganados',
  newFollowersEmpty: 'No hay nuevos seguidores en este periodo.',
  missingTitle: 'Instagram no los incluyó',
  missingLabel: 'Te siguen',
  missingNote: 'La exportación de Instagram a veces omite a personas que te siguen. Estas cuentas faltaban en una exportación pero conservan su fecha de seguimiento original, así que no cuentan como unfollows ni como seguidores nuevos.',
  youUnfollowedTitle: 'Dejaste de seguir',
  youUnfollowedLabel: 'Eliminaste',
  youUnfollowedEmpty: 'No dejaste de seguir a nadie en este periodo.',
  newFollowingTitle: 'Empezaste a seguir',
  newFollowingLabel: 'Nuevos seguidos',
  newFollowingEmpty: 'No empezaste a seguir a nadie nuevo en este periodo.',
};

const PT: DiffContent = {
  loading: 'Carregando…',
  loadingSnapshots: 'Carregando snapshots…',
  missingIds: 'Escolha duas exportações no histórico para compará-las.',
  notFound: 'Uma dessas exportações não está mais salva neste navegador. Escolha outras duas no histórico.',
  failedToLoad: 'Não conseguimos abrir essas exportações. Tente de novo pelo histórico.',
  platformMismatch: 'Esses snapshots são de apps diferentes (Instagram e Threads). Escolha dois do mesmo app para comparar.',
  backToHistory: '← Voltar ao histórico',
  historyNav: '← Histórico',
  eyebrow: 'COMPARAÇÃO DE SNAPSHOTS',
  headlineTemplate: (days) => `${days} dia${days !== 1 ? 's' : ''} de mudanças.`,
  statUnfollowedYou: 'Deixaram de te seguir',
  statNewFollowers: 'Novos seguidores',
  statYouUnfollowed: 'Você deixou de seguir',
  statNetChange: 'Mudança líquida',
  lostFollowersTitle: 'Quem deixou de te seguir',
  lostFollowersLabel: 'Seguidores perdidos',
  lostFollowersEmpty: 'Ninguém deixou de te seguir neste período.',
  newFollowersTitle: 'Novos seguidores',
  newFollowersLabel: 'Ganhos',
  newFollowersEmpty: 'Nenhum seguidor novo neste período.',
  missingTitle: 'O Instagram não os incluiu',
  missingLabel: 'Ainda seguem',
  missingNote: 'A exportação do Instagram às vezes deixa de fora pessoas que ainda te seguem. Estas contas faltaram em uma exportação, mas mantêm a data original em que te seguiram, então não contam como unfollows nem como seguidores novos.',
  youUnfollowedTitle: 'Você deixou de seguir',
  youUnfollowedLabel: 'Você removeu',
  youUnfollowedEmpty: 'Você não deixou de seguir ninguém neste período.',
  newFollowingTitle: 'Você começou a seguir',
  newFollowingLabel: 'Novos seguindo',
  newFollowingEmpty: 'Você não começou a seguir ninguém novo neste período.',
};

export function getDiffContent(locale: AppLocale): DiffContent {
  if (locale === 'es') return ES;
  if (locale === 'pt') return PT;
  return EN;
}
