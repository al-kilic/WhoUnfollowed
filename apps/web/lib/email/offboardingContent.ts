import type { AppLocale } from '@/i18n/routing';

// Offboarding emails, written as notes from Alan (replies reach him): when a
// Pro AI member cancels, and the day their access ends. No pressure, no
// discounts. No em dashes.
export interface OffboardingEmailContent {
  hi: (name: string | null) => string;
  button: string;
  sign: string;
  role: string;
  cancel: { subject: string; preview: (date: string) => string; done: (date: string) => string; free: string; ask: string; undo: (date: string) => string };
  ended: { subject: string; preview: string; done: string; kept: string; free: string; ask: string; back: string };
}

const en: OffboardingEmailContent = {
  hi: (name) => (name ? `Hi ${name},` : 'Hi there,'),
  button: 'Open Studio',
  sign: 'Alan',
  role: 'Founder, WhoUnfollowed',
  cancel: {
    subject: 'Your Pro AI won’t renew',
    preview: (d) => `You keep it until ${d}.`,
    done: (d) => `Your cancellation went through. You keep Pro AI until ${d}, and nothing renews after that.`,
    free: 'Your exports stay saved in your browser, and the free side of Studio keeps working: who doesn’t follow you back, from every new export.',
    ask: 'I’d really like to know what didn’t work for you. Just reply to this email, even one line helps. It comes straight to me.',
    undo: (d) => `Changed your mind? You can keep your plan any time before ${d} in Studio, under You, then Plan and billing.`,
  },
  ended: {
    subject: 'Your Pro AI has ended',
    preview: 'Your data stays. Here’s what still works.',
    done: 'Your Pro AI plan ended today, so the coach is paused.',
    kept: 'Your coach’s memory, goals and plans stay on your account. If you come back, it picks up where you left off.',
    free: 'Your exports stay saved in your browser, and Studio’s free side keeps working.',
    ask: 'If something was missing or didn’t work, reply and tell me. I read every one.',
    back: 'See Pro AI',
  },
};

const es: OffboardingEmailContent = {
  hi: (name) => (name ? `Hola, ${name}:` : 'Hola:'),
  button: 'Abrir Studio',
  sign: 'Alan',
  role: 'Fundador, WhoUnfollowed',
  cancel: {
    subject: 'Tu Pro AI no se renovará',
    preview: (d) => `Lo mantienes hasta el ${d}.`,
    done: (d) => `Tu cancelación se hizo. Mantienes Pro AI hasta el ${d} y después no se renueva nada.`,
    free: 'Tus exportaciones siguen guardadas en tu navegador y la parte gratuita de Studio sigue funcionando: quién no te sigue de vuelta, en cada exportación nueva.',
    ask: 'Me gustaría mucho saber qué no funcionó para ti. Responde a este correo, aunque sea una línea. Me llega directamente.',
    undo: (d) => `¿Cambiaste de idea? Puedes mantener tu plan antes del ${d} en Studio, en Tú, luego Plan y pagos.`,
  },
  ended: {
    subject: 'Tu Pro AI terminó',
    preview: 'Tus datos se quedan. Esto sigue funcionando.',
    done: 'Tu plan Pro AI terminó hoy, así que el coach está en pausa.',
    kept: 'La memoria, los objetivos y los planes de tu coach siguen en tu cuenta. Si vuelves, retoma donde lo dejaste.',
    free: 'Tus exportaciones siguen guardadas en tu navegador y la parte gratuita de Studio sigue funcionando.',
    ask: 'Si algo faltó o no funcionó, respóndeme y cuéntamelo. Leo cada mensaje.',
    back: 'Ver Pro AI',
  },
};

const pt: OffboardingEmailContent = {
  hi: (name) => (name ? `Oi, ${name},` : 'Oi,'),
  button: 'Abrir o Studio',
  sign: 'Alan',
  role: 'Fundador, WhoUnfollowed',
  cancel: {
    subject: 'Seu Pro AI não vai renovar',
    preview: (d) => `Você mantém até ${d}.`,
    done: (d) => `Seu cancelamento foi feito. Você mantém o Pro AI até ${d}, e nada é renovado depois disso.`,
    free: 'Suas exportações continuam salvas no seu navegador, e a parte grátis do Studio continua funcionando: quem não segue você de volta, em cada nova exportação.',
    ask: 'Eu queria muito saber o que não funcionou para você. É só responder a este e-mail, até uma linha ajuda. Ele chega direto para mim.',
    undo: (d) => `Mudou de ideia? Você pode manter seu plano antes de ${d} no Studio, em Você, depois Plano e pagamento.`,
  },
  ended: {
    subject: 'Seu Pro AI terminou',
    preview: 'Seus dados ficam. Veja o que continua funcionando.',
    done: 'Seu plano Pro AI terminou hoje, então o coach está pausado.',
    kept: 'A memória, as metas e os planos do seu coach continuam na sua conta. Se você voltar, ele continua de onde parou.',
    free: 'Suas exportações continuam salvas no seu navegador, e a parte grátis do Studio continua funcionando.',
    ask: 'Se algo faltou ou não funcionou, responda e me conte. Leio todas.',
    back: 'Ver o Pro AI',
  },
};

const CONTENT: Record<AppLocale, OffboardingEmailContent> = { en, es, pt };
export const getOffboardingEmailContent = (locale: AppLocale): OffboardingEmailContent => CONTENT[locale] ?? en;
