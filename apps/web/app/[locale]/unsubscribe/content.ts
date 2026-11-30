import type { AppLocale } from '@/i18n/routing';

export interface UnsubscribeContent {
  metaTitle: string;
  title: string;
  body: string;
  button: string;
  working: string;
  doneTitle: string;
  doneBody: string;
  missing: string;
  failed: string;
  backHome: string;
  // Variant for unfollow planner emails (?k=planner).
  planner: { title: string; body: string; button: string; doneTitle: string; doneBody: string };
  // Variant for the weekly brief email (?k=brief).
  brief: { title: string; body: string; button: string; doneTitle: string; doneBody: string };
}

const EN: UnsubscribeContent = {
  metaTitle: 'Stop reminder emails',
  title: 'Stop reminder emails?',
  body: 'You will no longer get the "time to check again" emails or the 3-month wrap emails. You can turn them back on any time from the results page or your account.',
  button: 'Stop reminders',
  working: 'Stopping...',
  doneTitle: 'Done. No more reminders.',
  doneBody: 'We removed you from reminder emails. Your account and data are untouched.',
  missing: 'This link is incomplete. Use the link from the email again.',
  failed: 'That link did not work. It may be old or already used. Write to us from the contact page and we will remove you by hand.',
  backHome: 'Back to WhoUnfollowed',
  planner: {
    title: 'Stop planner emails?',
    body: 'You will no longer get the unfollow planner updates. Your plan and progress stay in your browser, and you can turn emails back on in the planner.',
    button: 'Stop planner emails',
    doneTitle: 'Done. No more planner emails.',
    doneBody: 'Your plan is untouched. Only the emails stopped.',
  },
  brief: {
    title: 'Stop the weekly brief email?',
    body: 'You will no longer get the weekly brief by email. It stays in Studio under Plan, and you can turn the email back on in You, Settings, Notifications.',
    button: 'Stop the brief email',
    doneTitle: 'Done. No more brief emails.',
    doneBody: 'Your account and plan are untouched. Only the email stopped.',
  },
};

const ES: UnsubscribeContent = {
  metaTitle: 'Dejar los recordatorios',
  title: '¿Dejar de recibir recordatorios?',
  body: 'Ya no recibirás los emails de "hora de revisar de nuevo" ni los del resumen de 3 meses. Puedes volver a activarlos cuando quieras desde la página de resultados o tu cuenta.',
  button: 'Dejar los recordatorios',
  working: 'Desactivando...',
  doneTitle: 'Listo. No más recordatorios.',
  doneBody: 'Te quitamos de los emails de recordatorio. Tu cuenta y tus datos siguen igual.',
  missing: 'Este enlace está incompleto. Usa de nuevo el enlace del email.',
  failed: 'Ese enlace no funcionó. Puede ser antiguo o ya usado. Escríbenos desde la página de contacto y te quitamos a mano.',
  backHome: 'Volver a WhoUnfollowed',
  planner: {
    title: '¿Dejar los emails del planificador?',
    body: 'Ya no recibirás las novedades del planificador de unfollows. Tu plan y tu avance siguen en tu navegador, y puedes volver a activar los emails en el planificador.',
    button: 'Dejar los emails del planificador',
    doneTitle: 'Listo. No más emails del planificador.',
    doneBody: 'Tu plan sigue igual. Solo se detuvieron los emails.',
  },
  brief: {
    title: '¿Dejar el resumen semanal por email?',
    body: 'Ya no recibirás el resumen semanal por email. Sigue en Studio, en Plan, y puedes volver a activar el email en Tú, Ajustes, Notificaciones.',
    button: 'Dejar el email del resumen',
    doneTitle: 'Listo. No más emails del resumen.',
    doneBody: 'Tu cuenta y tu plan siguen igual. Solo se detuvo el email.',
  },
};

const PT: UnsubscribeContent = {
  metaTitle: 'Parar os lembretes',
  title: 'Parar os emails de lembrete?',
  body: 'Você não vai mais receber os emails de "hora de conferir de novo" nem os da retrospectiva de 3 meses. Pode reativar quando quiser na página de resultados ou na sua conta.',
  button: 'Parar lembretes',
  working: 'Parando...',
  doneTitle: 'Pronto. Sem mais lembretes.',
  doneBody: 'Tiramos você dos emails de lembrete. Sua conta e seus dados continuam iguais.',
  missing: 'Este link está incompleto. Use de novo o link do email.',
  failed: 'Esse link não funcionou. Pode ser antigo ou já usado. Escreva para nós pela página de contato e removemos você manualmente.',
  backHome: 'Voltar ao WhoUnfollowed',
  planner: {
    title: 'Parar os emails do planejador?',
    body: 'Você não vai mais receber as novidades do planejador de unfollows. Seu plano e seu progresso continuam no navegador, e você pode reativar os emails no planejador.',
    button: 'Parar emails do planejador',
    doneTitle: 'Pronto. Sem mais emails do planejador.',
    doneBody: 'Seu plano continua igual. Só os emails pararam.',
  },
  brief: {
    title: 'Parar o resumo semanal por email?',
    body: 'Você não vai mais receber o resumo semanal por email. Ele continua no Studio, em Plano, e você pode reativar o email em Você, Configurações, Notificações.',
    button: 'Parar o email do resumo',
    doneTitle: 'Pronto. Sem mais emails do resumo.',
    doneBody: 'Sua conta e seu plano continuam iguais. Só o email parou.',
  },
};

export function getUnsubscribeContent(locale: AppLocale): UnsubscribeContent {
  if (locale === 'es') return ES;
  if (locale === 'pt') return PT;
  return EN;
}
