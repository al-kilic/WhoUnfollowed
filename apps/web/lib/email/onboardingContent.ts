import type { AppLocale } from '@/i18n/routing';

// Copy for the two emails Studio setup sends: the welcome note from Alan, and
// the one "add your full export" reminder a member asks for. No em dashes.
export interface OnboardingEmailContent {
  welcome: {
    subject: string;
    preview: string;
    hi: (name: string | null) => string;
    intro: string;
    pro: string;
    free: string;
    reply: string;
    button: string;
    sign: string;
    role: string;
  };
  nudge: {
    subject: string;
    preview: string;
    title: string;
    body: string;
    steps: [string, string, string];
    button: string;
    waiting: string;
    guide: string;
    footer: string;
  };
}

const en: OnboardingEmailContent = {
  welcome: {
    subject: 'Welcome to WhoUnfollowed, from Alan',
    preview: 'A short hello, and how to reach me.',
    hi: (name) => (name ? `Hi ${name},` : 'Hi there,'),
    intro: "I'm Alan. I build WhoUnfollowed on my own, and I wanted to say thanks for joining.",
    pro: 'Your Pro AI coach is ready in Studio. It reads your exports and tells you what to post next, based on what works for your account.',
    free: "Studio shows who unfollowed you, who doesn't follow back, and how your account changes, all from your own Instagram export. The file is read in your browser and never uploaded.",
    reply: 'Studio is new. If something is confusing, missing or broken, just reply to this email. It comes straight to me, and I answer every one.',
    button: 'Open Studio',
    sign: 'Alan',
    role: 'Founder, WhoUnfollowed',
  },
  nudge: {
    subject: 'Did Instagram send your export?',
    preview: 'Add it to Studio and see your whole history.',
    title: 'Did Instagram send your export?',
    body: 'You asked us to remind you today. When the email from Instagram arrives, add the file to Studio. It is read in your browser and never uploaded.',
    steps: [
      'Open the email from Instagram and download the ZIP file',
      'Open WhoUnfollowed and add the ZIP. No need to unzip it',
      'See your whole history: every follower, your posts and Instagram\'s own numbers',
    ],
    button: 'Add my export',
    waiting: 'Still waiting? Instagram can take up to a day, sometimes a bit longer.',
    guide: 'How to ask for it',
    footer: 'You got this one email because you asked for it in Studio setup. Nothing else follows from it.',
  },
};

const es: OnboardingEmailContent = {
  welcome: {
    subject: 'Bienvenido a WhoUnfollowed, de parte de Alan',
    preview: 'Un saludo corto, y cómo escribirme.',
    hi: (name) => (name ? `Hola, ${name}:` : 'Hola:'),
    intro: 'Soy Alan. Hago WhoUnfollowed yo solo y quería darte las gracias por unirte.',
    pro: 'Tu coach de Pro AI ya está listo en Studio. Lee tus exportaciones y te dice qué publicar después, según lo que funciona en tu cuenta.',
    free: 'Studio te muestra quién dejó de seguirte, quién no te sigue de vuelta y cómo cambia tu cuenta, todo a partir de tu propia exportación de Instagram. El archivo se lee en tu navegador y nunca se sube.',
    reply: 'Studio es nuevo. Si algo confunde, falta o falla, responde a este correo. Me llega directamente y contesto todos.',
    button: 'Abrir Studio',
    sign: 'Alan',
    role: 'Fundador, WhoUnfollowed',
  },
  nudge: {
    subject: '¿Ya te envió Instagram tu exportación?',
    preview: 'Añádela a Studio y ve toda tu historia.',
    title: '¿Ya te envió Instagram tu exportación?',
    body: 'Nos pediste que te lo recordáramos hoy. Cuando llegue el correo de Instagram, añade el archivo a Studio. Se lee en tu navegador y nunca se sube.',
    steps: [
      'Abre el correo de Instagram y descarga el archivo ZIP',
      'Abre WhoUnfollowed y añade el ZIP. No hace falta descomprimirlo',
      'Ve toda tu historia: cada seguidor, tus publicaciones y los números de Instagram',
    ],
    button: 'Añadir mi exportación',
    waiting: '¿Aún no llega? Instagram puede tardar hasta un día, a veces un poco más.',
    guide: 'Cómo pedirla',
    footer: 'Recibes este único correo porque lo pediste en la configuración de Studio. No vendrá nada más por esto.',
  },
};

const pt: OnboardingEmailContent = {
  welcome: {
    subject: 'Boas-vindas ao WhoUnfollowed, da parte do Alan',
    preview: 'Um oi rápido, e como falar comigo.',
    hi: (name) => (name ? `Oi, ${name},` : 'Oi,'),
    intro: 'Eu sou o Alan. Faço o WhoUnfollowed sozinho e queria agradecer por você ter entrado.',
    pro: 'Seu coach do Pro AI já está pronto no Studio. Ele lê suas exportações e diz o que postar depois, com base no que funciona na sua conta.',
    free: 'O Studio mostra quem deixou de seguir você, quem não segue de volta e como sua conta muda, tudo a partir da sua própria exportação do Instagram. O arquivo é lido no seu navegador e nunca é enviado.',
    reply: 'O Studio é novo. Se algo estiver confuso, faltando ou quebrado, é só responder a este e-mail. Ele chega direto para mim, e eu respondo todos.',
    button: 'Abrir o Studio',
    sign: 'Alan',
    role: 'Fundador, WhoUnfollowed',
  },
  nudge: {
    subject: 'O Instagram já mandou sua exportação?',
    preview: 'Adicione ao Studio e veja toda a sua história.',
    title: 'O Instagram já mandou sua exportação?',
    body: 'Você pediu para lembrarmos hoje. Quando o e-mail do Instagram chegar, adicione o arquivo ao Studio. Ele é lido no seu navegador e nunca é enviado.',
    steps: [
      'Abra o e-mail do Instagram e baixe o arquivo ZIP',
      'Abra o WhoUnfollowed e adicione o ZIP. Não precisa descompactar',
      'Veja toda a sua história: cada seguidor, seus posts e os números do próprio Instagram',
    ],
    button: 'Adicionar minha exportação',
    waiting: 'Ainda não chegou? O Instagram pode levar até um dia, às vezes um pouco mais.',
    guide: 'Como pedir',
    footer: 'Você recebeu este único e-mail porque pediu na configuração do Studio. Nada mais vem depois dele.',
  },
};

const CONTENT: Record<AppLocale, OnboardingEmailContent> = { en, es, pt };

export function getOnboardingEmailContent(locale: AppLocale): OnboardingEmailContent {
  return CONTENT[locale] ?? en;
}
