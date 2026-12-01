import type { FeedbackSentiment } from '@ig-tracker/core';

export interface FeedbackSentimentContent {
  value: FeedbackSentiment;
  emoji: string;
  label: string;
  reasons: string[];
}

export interface FeedbackWidgetContent {
  pill: string;
  ariaToggleOpen: string;
  ariaToggleClose: string;
  dialogAriaLabel: string;
  thanks: string;
  howsItGoing: string;
  radioGroupAriaLabel: string;
  pickReason: string;
  commentPlaceholder: string;
  errorMessage: string;
  sending: string;
  sendFeedback: string;
  sentiments: FeedbackSentimentContent[];
}

export const EN_FEEDBACK_WIDGET: FeedbackWidgetContent = {
  pill: 'Feedback',
  ariaToggleOpen: 'Give feedback',
  ariaToggleClose: 'Close feedback form',
  dialogAriaLabel: 'Feedback form',
  thanks: 'Thanks for the feedback.',
  howsItGoing: "How's it going so far?",
  radioGroupAriaLabel: "How's your experience been?",
  pickReason: 'Pick the closest one',
  commentPlaceholder: 'Anything else? (optional)',
  errorMessage: 'Something went wrong. Mind trying again?',
  sending: 'Sending…',
  sendFeedback: 'Send feedback',
  sentiments: [
    { value: 'angry', emoji: '😠', label: 'Angry', reasons: [
      'My results are wrong',
      "My export wouldn't upload",
      'The page broke or froze',
      'Lost my history',
      'Something else',
    ] },
    { value: 'sad', emoji: '😞', label: 'Sad', reasons: [
      'People show as not following back, but they do',
      "Numbers don't match Instagram",
      'The export took too long',
      'Hard to find my way around',
      'Missing a feature I needed',
      'Pro AI feels too expensive',
      'Something else',
    ] },
    { value: 'neutral', emoji: '😐', label: 'Neutral', reasons: [
      'Works, but some numbers look off',
      'Works, but nothing stood out',
      'Not sure what to do next',
      'Just exploring',
      'Something else',
    ] },
    { value: 'happy', emoji: '🙂', label: 'Happy', reasons: [
      'Found who unfollowed me',
      'Clean and easy to use',
      'Love that nothing is uploaded',
      'The insights are interesting',
      'Something else',
    ] },
    { value: 'delighted', emoji: '🤩', label: 'Delighted', reasons: [
      'Exactly what I needed',
      'Already recommending it',
      'Better than other unfollower apps',
      'I want more of this',
      'Something else',
    ] },
  ],
};

export const ES_FEEDBACK_WIDGET: FeedbackWidgetContent = {
  pill: 'Opinión',
  ariaToggleOpen: 'Dar tu opinión',
  ariaToggleClose: 'Cerrar formulario de opinión',
  dialogAriaLabel: 'Formulario de opinión',
  thanks: 'Gracias por tu opinión.',
  howsItGoing: '¿Qué tal va todo hasta ahora?',
  radioGroupAriaLabel: '¿Cómo ha sido tu experiencia?',
  pickReason: 'Elige la más cercana',
  commentPlaceholder: '¿Algo más? (opcional)',
  errorMessage: 'Algo salió mal. ¿Puedes intentarlo de nuevo?',
  sending: 'Enviando…',
  sendFeedback: 'Enviar opinión',
  sentiments: [
    { value: 'angry', emoji: '😠', label: 'Enojado', reasons: [
      'Mis resultados están mal',
      'Mi exportación no se subió',
      'La página se rompió o se congeló',
      'Perdí mi historial',
      'Otra cosa',
    ] },
    { value: 'sad', emoji: '😞', label: 'Triste', reasons: [
      'Aparecen como que no me siguen, pero sí me siguen',
      'Los números no coinciden con Instagram',
      'La exportación tardó demasiado',
      'Me cuesta orientarme',
      'Falta una función que necesitaba',
      'Pro AI me parece caro',
      'Otra cosa',
    ] },
    { value: 'neutral', emoji: '😐', label: 'Normal', reasons: [
      'Funciona, pero algunos números no cuadran',
      'Funciona, pero nada me llamó la atención',
      'No sé qué hacer ahora',
      'Solo estoy mirando',
      'Otra cosa',
    ] },
    { value: 'happy', emoji: '🙂', label: 'Contento', reasons: [
      'Encontré quién me dejó de seguir',
      'Limpio y fácil de usar',
      'Me encanta que no se suba nada',
      'Los datos son interesantes',
      'Otra cosa',
    ] },
    { value: 'delighted', emoji: '🤩', label: 'Encantado', reasons: [
      'Justo lo que necesitaba',
      'Ya lo estoy recomendando',
      'Mejor que otras apps de unfollowers',
      'Quiero más de esto',
      'Otra cosa',
    ] },
  ],
};

export const PT_FEEDBACK_WIDGET: FeedbackWidgetContent = {
  pill: 'Feedback',
  ariaToggleOpen: 'Dar feedback',
  ariaToggleClose: 'Fechar formulário de feedback',
  dialogAriaLabel: 'Formulário de feedback',
  thanks: 'Obrigado pelo feedback.',
  howsItGoing: 'Como está indo até agora?',
  radioGroupAriaLabel: 'Como tem sido sua experiência?',
  pickReason: 'Escolha a mais próxima',
  commentPlaceholder: 'Mais alguma coisa? (opcional)',
  errorMessage: 'Algo deu errado. Pode tentar novamente?',
  sending: 'Enviando…',
  sendFeedback: 'Enviar feedback',
  sentiments: [
    { value: 'angry', emoji: '😠', label: 'Irritado', reasons: [
      'Meus resultados estão errados',
      'Minha exportação não subiu',
      'A página quebrou ou travou',
      'Perdi meu histórico',
      'Outra coisa',
    ] },
    { value: 'sad', emoji: '😞', label: 'Triste', reasons: [
      'Aparecem como se não me seguissem, mas seguem',
      'Os números não batem com o Instagram',
      'A exportação demorou demais',
      'Difícil de me achar no app',
      'Falta um recurso que eu precisava',
      'O Pro AI parece caro',
      'Outra coisa',
    ] },
    { value: 'neutral', emoji: '😐', label: 'Neutro', reasons: [
      'Funciona, mas alguns números parecem errados',
      'Funciona, mas nada se destacou',
      'Não sei o que fazer agora',
      'Só estou explorando',
      'Outra coisa',
    ] },
    { value: 'happy', emoji: '🙂', label: 'Feliz', reasons: [
      'Achei quem deixou de me seguir',
      'Limpo e fácil de usar',
      'Adoro que nada é enviado',
      'Os dados são interessantes',
      'Outra coisa',
    ] },
    { value: 'delighted', emoji: '🤩', label: 'Encantado', reasons: [
      'Exatamente o que eu precisava',
      'Já estou recomendando',
      'Melhor que outros apps de unfollow',
      'Quero mais disso',
      'Outra coisa',
    ] },
  ],
};

export function getFeedbackWidgetContent(locale: string): FeedbackWidgetContent {
  if (locale === 'es') return ES_FEEDBACK_WIDGET;
  if (locale === 'pt') return PT_FEEDBACK_WIDGET;
  return EN_FEEDBACK_WIDGET;
}
