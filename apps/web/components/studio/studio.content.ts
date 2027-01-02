import type { AppLocale } from '@/i18n/routing';

// Copy for the Studio shell (/app): navigation, plan labels, locks and the
// upgrade sheet. Page-specific copy lives next to each page.

export type StudioNavKey =
  | 'today' | 'ask' | 'create' | 'plan' | 'radar' | 'results' | 'you'
  | 'overview' | 'fixes' | 'growth' | 'people' | 'whyLeft' | 'benchmarks'
  | 'list' | 'history' | 'posted' | 'insights' | 'ideas' | 'goals' | 'brief' | 'kit' | 'guides'
  | 'write' | 'check' | 'planCal' | 'settings' | 'credits' | 'memory';

export type SheetFeature = 'radar' | 'history' | 'coach' | 'create' | 'plan' | 'ask' | 'goals' | 'insights' | 'csv';

export interface StudioContent {
  name: string;
  menu: string;
  closeMenu: string;
  nav: Record<StudioNavKey, string>;
  groupCoach: string;
  // Pro AI is in beta (founder, 2026-11-27): a tag next to the Coach group.
  beta: string;
  betaHint: string;
  collapseNav: string;
  expandNav: string;
  groupData: string;
  notSignedIn: string;
  signIn: string;
  // Menu link while Studio setup (/app/welcome) is not finished.
  finishSetup: string;
  // Menu button: a note straight to the founder (/api/site-feedback).
  feedback: { button: string; title: string; body: string; ph: string; send: string; sending: string; sent: string; failed: string; close: string };
  saveStudio: string;
  backToSite: string;
  // The sidebar logo: hover turns it into a way home to the main site.
  homeLabel: string;
  plan: { free: string; pro: string; proAi: string; earlyLifetime: string };
  comingLater: string;
  soon: string;
  upgradePro: { title: string; body: string; cta: string };
  loading: string;
  empty: {
    title: string; body: string; upload: string; howTo: string;
    anonTitle: string; anonBody: string; steps: [string, string, string];
    privacy: string; haveAccount: string; noAccount: string;
  };
  cloud: {
    title: (n: number) => string; loading: (n: number) => string; lockedBody: string;
    password: string; unlock: string; unlocking: string; wrong: string; failed: string; tooBig: string; retry: string;
    paused: string; pausedBody: string; synced: string; syncedTitle: string; sync: string; syncTitle: string; syncing: string; syncFailed: string;
  };
  lock: {
    pro: string;
    proAi: string;
    cta: string;
  };
  sheet: {
    eyebrow: string;
    titles: Record<SheetFeature, string>;
    // The first PRO_BULLETS bullets are Pro features: members who already have
    // Pro (early Lifetime, old Pro) see them marked as included.
    bullets: string[];
    included: string;
    // Opened from a who-left lock: the real count, above blurred rows.
    leftCount: (n: string) => string;
    leftHidden: string;
    monthly: string;
    yearly: string;
    perMonth: (price: string) => string;
    perYear: (price: string) => string;
    yearlyNote: (perMonth: string) => string;
    firstMonth: (first: string) => string;
    cancel: string;
    privacy: string;
    start: string;
    notNow: string;
    error: string;
    legacyNote: string;
  };
  signOut: string;
  // Phone tab bar: the button that opens the full menu.
  more: string;
  // Sidebar card for accounts without Pro AI: what it adds, opens the sheet on click.
  proCard: { title: string; body: string };
}

export const PRO_BULLETS = 2;

const EN: StudioContent = {
  name: 'Studio',
  menu: 'Open menu',
  closeMenu: 'Close menu',
  nav: {
    today: 'Today', ask: 'Ask coach', create: 'Create', plan: 'Plan', radar: 'Radar', results: 'Results', you: 'You',
    overview: 'Overview', fixes: 'Fixes', growth: 'Growth', people: 'People', whyLeft: 'Why they left', benchmarks: 'Benchmarks',
    list: 'List', history: 'History', posted: 'Posted', insights: 'Photo insights', ideas: 'Ideas', goals: 'Goal', brief: 'Weekly brief', kit: 'Media kit', guides: 'Guides',
    write: 'Write', check: 'Check a post', planCal: '30-day plan', settings: 'Settings', credits: 'Monthly use', memory: 'Memory',
  },
  groupCoach: 'Coach',
  beta: 'Beta',
  betaHint: 'Pro AI is in beta. Something may not work now and then. We fix it fast.',
  collapseNav: 'Collapse the menu',
  expandNav: 'Expand the menu',
  groupData: 'Your data',
  notSignedIn: 'Not signed in',
  signIn: 'Sign in',
  finishSetup: 'Finish setup',
  feedback: { button: 'Feedback', title: 'Tell Alan', body: 'An idea, a bug, something missing. I read every message and reply by email.', ph: 'I wish Studio could...', send: 'Send to Alan', sending: 'Sending...', sent: 'Thanks. It’s on its way to Alan.', failed: 'That didn’t send. Try again in a moment.', close: 'Close' },
  saveStudio: 'Save your Studio',
  backToSite: 'Back to the site',
  signOut: 'Sign out',
  more: 'More',
  proCard: { title: 'What Pro AI adds', body: 'Radar fixes and people, a coach and a 30-day post plan.' },
  homeLabel: 'Back to whounfollowed.co',
  plan: { free: 'Free', pro: 'Pro', proAi: 'Pro AI', earlyLifetime: 'Early Lifetime' },
  comingLater: 'Coming later',
  soon: 'Soon',
  upgradePro: { title: 'You have Pro', body: "Your coach runs on a small trial gift. Pro AI adds generous monthly use.", cta: 'Upgrade to Pro AI' },
  loading: 'Opening your Studio...',
  empty: {
    title: 'Let\'s fill your Studio',
    body: 'Add your Instagram export and Studio shows who unfollowed you, who doesn\'t follow back, and how your account changes over time.',
    upload: 'Add your export',
    howTo: 'How to get it',
    anonTitle: 'Welcome to Studio',
    anonBody: 'See who unfollowed you, who doesn\'t follow back, and how your account changes. No Instagram password, ever.',
    steps: ['Ask Instagram for your data (often minutes, sometimes up to a day)', 'Add the ZIP file here', 'See your results right away'],
    privacy: 'Your file stays on this device. We never see it.',
    haveAccount: 'Already have an account?',
    noAccount: 'No account needed to look around.',
  },
  cloud: {
    title: (n) => `${n} export${n === 1 ? '' : 's'} saved from your other devices`,
    loading: (n) => `Loading ${n} export${n === 1 ? '' : 's'} from your other devices...`,
    lockedBody: 'Enter your account password to unlock them on this device. They stay encrypted until then.',
    password: 'Account password', unlock: 'Load them here', unlocking: 'Unlocking...',
    wrong: 'Wrong password. Try again.', failed: 'Sync didn’t finish. Try again in a moment.', tooBig: 'One export is too large to sync. It stays on this device.', retry: 'Try again',
    paused: 'Sync is paused on this device', pausedBody: 'Enter your account password to keep this device in step with your others.',
    synced: 'Synced', syncedTitle: 'Encrypted copy saved. It loads on your other devices.', sync: 'Sync', syncTitle: 'Save an encrypted copy so this export shows on your other devices', syncing: 'Syncing...', syncFailed: 'Didn’t sync. Try again.',
  },
  lock: { pro: 'Pro', proAi: 'Pro AI', cta: 'See what Pro AI adds' },
  sheet: {
    eyebrow: 'PRO AI',
    titles: {
      radar: 'See how you grow and what to fix first',
      history: 'See the name of everyone who left',
      coach: 'Get answers from your own numbers',
      create: 'Write posts in your own voice',
      plan: 'Get your 30-day post plan',
      ask: 'Ask your coach anything',
      goals: 'Track a goal and get check-ins',
      insights: 'See which of your photos work, and why',
      csv: 'Export your lists as often as you like',
    },
    included: 'In your plan',
    leftCount: (n) => `${n} people left between your two exports. See every name, and who leaves next time.`,
    leftHidden: 'Names hidden until you upgrade',
    bullets: [
      'Radar: your growth and what to fix first',
      'The name of everyone who unfollowed you, on your phone and iPad too',
      'An AI coach that answers from your numbers, scores your posts and plans 30 days',
    ],
    monthly: 'Monthly',
    yearly: 'Yearly',
    perMonth: (p) => `${p} a month`,
    perYear: (p) => `${p} a year`,
    yearlyNote: (m) => `About ${m} a month`,
    firstMonth: (p) => `Your first month is ${p}`,
    cancel: 'Cancel any time.',
    privacy: 'Your followers never leave your browser. The coach only gets counts and dates, never usernames.',
    start: 'Continue to checkout',
    notNow: 'Not now',
    error: 'Checkout could not start. Try again in a moment.',
    legacyNote: 'You already have Pro. Pro AI adds the coach, with generous monthly use.',
  },
};

const ES: StudioContent = {
  name: 'Studio',
  menu: 'Abrir menú',
  closeMenu: 'Cerrar menú',
  nav: {
    today: 'Hoy', ask: 'Pregunta al coach', create: 'Crear', plan: 'Plan', radar: 'Radar', results: 'Resultados', you: 'Tú',
    overview: 'Resumen', fixes: 'Arreglos', growth: 'Crecimiento', people: 'Personas', whyLeft: 'Por qué se fueron', benchmarks: 'Comparativas',
    list: 'Lista', history: 'Historial', posted: 'Publicadas', insights: 'Análisis de fotos', ideas: 'Ideas', goals: 'Objetivo', brief: 'Resumen semanal', kit: 'Media kit', guides: 'Guías',
    write: 'Escribir', check: 'Revisar una publicación', planCal: 'Plan de 30 días', settings: 'Ajustes', credits: 'Uso mensual', memory: 'Memoria',
  },
  groupCoach: 'Coach',
  beta: 'Beta',
  betaHint: 'Pro AI está en beta. Algo puede fallar de vez en cuando. Lo arreglamos rápido.',
  collapseNav: 'Contraer el menú',
  expandNav: 'Expandir el menú',
  groupData: 'Tus datos',
  notSignedIn: 'Sin iniciar sesión',
  signIn: 'Iniciar sesión',
  finishSetup: 'Terminar configuración',
  feedback: { button: 'Comentarios', title: 'Escríbele a Alan', body: 'Una idea, un error, algo que falta. Leo cada mensaje y respondo por correo.', ph: 'Me gustaría que Studio...', send: 'Enviar a Alan', sending: 'Enviando...', sent: 'Gracias. Ya va de camino a Alan.', failed: 'No se envió. Inténtalo de nuevo en un momento.', close: 'Cerrar' },
  saveStudio: 'Guarda tu Studio',
  backToSite: 'Volver al sitio',
  signOut: 'Cerrar sesión',
  more: 'Más',
  proCard: { title: 'Lo que añade Pro AI', body: 'Arreglos y personas en Radar, un coach y un plan de 30 días.' },
  homeLabel: 'Volver a whounfollowed.co',
  plan: { free: 'Gratis', pro: 'Pro', proAi: 'Pro AI', earlyLifetime: 'De por vida (primeros)' },
  comingLater: 'Próximamente',
  soon: 'Pronto',
  upgradePro: { title: 'Tienes Pro', body: "Tu coach funciona con un pequeño regalo de prueba. Pro AI suma un uso mensual generoso.", cta: 'Pasar a Pro AI' },
  loading: 'Abriendo tu Studio...',
  empty: {
    title: 'Llenemos tu Studio',
    body: 'Añade tu exportación de Instagram y Studio te muestra quién dejó de seguirte, quién no te sigue y cómo cambia tu cuenta con el tiempo.',
    upload: 'Añade tu exportación',
    howTo: 'Cómo obtenerla',
    anonTitle: 'Bienvenido a Studio',
    anonBody: 'Mira quién dejó de seguirte, quién no te sigue y cómo cambia tu cuenta. Nunca te pedimos tu contraseña de Instagram.',
    steps: ['Pide tus datos a Instagram (a menudo minutos, a veces hasta un día)', 'Añade aquí el archivo ZIP', 'Mira tus resultados al momento'],
    privacy: 'Tu archivo se queda en este dispositivo. Nunca lo vemos.',
    haveAccount: '¿Ya tienes cuenta?',
    noAccount: 'No necesitas cuenta para echar un vistazo.',
  },
  cloud: {
    title: (n) => `${n} ${n === 1 ? 'exportación guardada' : 'exportaciones guardadas'} desde tus otros dispositivos`,
    loading: (n) => `Cargando ${n} ${n === 1 ? 'exportación' : 'exportaciones'} de tus otros dispositivos...`,
    lockedBody: 'Escribe la contraseña de tu cuenta para abrirlas en este dispositivo. Siguen cifradas hasta entonces.',
    password: 'Contraseña de la cuenta', unlock: 'Cargarlas aquí', unlocking: 'Desbloqueando...',
    wrong: 'Contraseña incorrecta. Inténtalo de nuevo.', failed: 'La sincronización no terminó. Inténtalo en un momento.', tooBig: 'Una exportación es demasiado grande para sincronizar. Se queda en este dispositivo.', retry: 'Reintentar',
    paused: 'La sincronización está en pausa en este dispositivo', pausedBody: 'Escribe la contraseña de tu cuenta para mantener este dispositivo al día con los demás.',
    synced: 'Sincronizada', syncedTitle: 'Copia cifrada guardada. Se carga en tus otros dispositivos.', sync: 'Sincronizar', syncTitle: 'Guarda una copia cifrada para ver esta exportación en tus otros dispositivos', syncing: 'Sincronizando...', syncFailed: 'No se sincronizó. Inténtalo de nuevo.',
  },
  lock: { pro: 'Pro', proAi: 'Pro AI', cta: 'Mira lo que añade Pro AI' },
  sheet: {
    eyebrow: 'PRO AI',
    titles: {
      radar: 'Mira cómo creces y qué arreglar primero',
      history: 'Mira el nombre de todos los que se fueron',
      coach: 'Recibe respuestas con tus propias cifras',
      create: 'Escribe publicaciones con tu propia voz',
      plan: 'Tu plan de publicaciones de 30 días',
      ask: 'Pregúntale lo que quieras a tu coach',
      goals: 'Sigue una meta y recibe seguimientos',
      insights: 'Descubre qué fotos funcionan y por qué',
      csv: 'Exporta tus listas las veces que quieras',
    },
    included: 'En tu plan',
    leftCount: (n) => `${n} personas se fueron entre tus dos exportaciones. Mira cada nombre, y quién se va la próxima vez.`,
    leftHidden: 'Nombres ocultos hasta que mejores tu plan',
    bullets: [
      'Radar: cómo creces y qué arreglar primero',
      'El nombre de quien te dejó de seguir, también en tu móvil y iPad',
      'Un coach con IA que responde con tus cifras, puntúa tus posts y planifica 30 días',
    ],
    monthly: 'Mensual',
    yearly: 'Anual',
    perMonth: (p) => `${p} al mes`,
    perYear: (p) => `${p} al año`,
    yearlyNote: (m) => `Unos ${m} al mes`,
    firstMonth: (p) => `Tu primer mes cuesta ${p}`,
    cancel: 'Cancela cuando quieras.',
    privacy: 'Tus seguidores nunca salen de tu navegador. El coach solo recibe cifras y fechas, nunca nombres de usuario.',
    start: 'Continuar al pago',
    notNow: 'Ahora no',
    error: 'No se pudo iniciar el pago. Inténtalo de nuevo en un momento.',
    legacyNote: 'Ya tienes Pro. Pro AI añade el coach, con un uso mensual generoso.',
  },
};

const PT: StudioContent = {
  name: 'Studio',
  menu: 'Abrir menu',
  closeMenu: 'Fechar menu',
  nav: {
    today: 'Hoje', ask: 'Pergunte ao coach', create: 'Criar', plan: 'Plano', radar: 'Radar', results: 'Resultados', you: 'Você',
    overview: 'Resumo', fixes: 'Ajustes', growth: 'Crescimento', people: 'Pessoas', whyLeft: 'Por que saíram', benchmarks: 'Comparativos',
    list: 'Lista', history: 'Histórico', posted: 'Postados', insights: 'Análise de fotos', ideas: 'Ideias', goals: 'Meta', brief: 'Resumo semanal', kit: 'Media kit', guides: 'Guias',
    write: 'Escrever', check: 'Revisar um post', planCal: 'Plano de 30 dias', settings: 'Configurações', credits: 'Uso mensal', memory: 'Memória',
  },
  groupCoach: 'Coach',
  beta: 'Beta',
  betaHint: 'O Pro AI está em beta. Algo pode falhar de vez em quando. Corrigimos rápido.',
  collapseNav: 'Recolher o menu',
  expandNav: 'Expandir o menu',
  groupData: 'Seus dados',
  notSignedIn: 'Sem login',
  signIn: 'Entrar',
  finishSetup: 'Concluir configuração',
  feedback: { button: 'Feedback', title: 'Fale com o Alan', body: 'Uma ideia, um erro, algo faltando. Leio cada mensagem e respondo por e-mail.', ph: 'Eu queria que o Studio...', send: 'Enviar para o Alan', sending: 'Enviando...', sent: 'Obrigado. Já está a caminho do Alan.', failed: 'Não foi enviado. Tente de novo em instantes.', close: 'Fechar' },
  saveStudio: 'Salve seu Studio',
  backToSite: 'Voltar ao site',
  signOut: 'Sair',
  more: 'Mais',
  proCard: { title: 'O que o Pro AI adiciona', body: 'Correções e pessoas no Radar, um coach e um plano de 30 dias.' },
  homeLabel: 'Voltar para whounfollowed.co',
  plan: { free: 'Grátis', pro: 'Pro', proAi: 'Pro AI', earlyLifetime: 'Vitalício (primeiros)' },
  comingLater: 'Em breve',
  soon: 'Em breve',
  upgradePro: { title: 'Você tem o Pro', body: "Seu coach usa um pequeno presente de teste. O Pro AI adiciona uso mensal generoso.", cta: 'Mudar para o Pro AI' },
  loading: 'Abrindo seu Studio...',
  empty: {
    title: 'Vamos preencher seu Studio',
    body: 'Adicione sua exportação do Instagram e o Studio mostra quem deixou de seguir você, quem não segue de volta e como sua conta muda com o tempo.',
    upload: 'Adicionar exportação',
    howTo: 'Como obter',
    anonTitle: 'Boas-vindas ao Studio',
    anonBody: 'Veja quem deixou de seguir você, quem não segue de volta e como sua conta muda. Nunca pedimos sua senha do Instagram.',
    steps: ['Peça seus dados ao Instagram (muitas vezes minutos, às vezes até um dia)', 'Adicione o arquivo ZIP aqui', 'Veja seus resultados na hora'],
    privacy: 'Seu arquivo fica neste aparelho. Nós nunca o vemos.',
    haveAccount: 'Já tem conta?',
    noAccount: 'Não precisa de conta para dar uma olhada.',
  },
  cloud: {
    title: (n) => `${n} ${n === 1 ? 'exportação salva' : 'exportações salvas'} nos seus outros aparelhos`,
    loading: (n) => `Carregando ${n} ${n === 1 ? 'exportação' : 'exportações'} dos seus outros aparelhos...`,
    lockedBody: 'Digite a senha da sua conta para abri-las neste aparelho. Elas continuam criptografadas até lá.',
    password: 'Senha da conta', unlock: 'Carregar aqui', unlocking: 'Desbloqueando...',
    wrong: 'Senha incorreta. Tente de novo.', failed: 'A sincronização não terminou. Tente de novo em instantes.', tooBig: 'Uma exportação é grande demais para sincronizar. Ela fica neste aparelho.', retry: 'Tentar de novo',
    paused: 'A sincronização está pausada neste aparelho', pausedBody: 'Digite a senha da sua conta para manter este aparelho igual aos outros.',
    synced: 'Sincronizada', syncedTitle: 'Cópia criptografada salva. Ela abre nos seus outros aparelhos.', sync: 'Sincronizar', syncTitle: 'Salve uma cópia criptografada para ver esta exportação nos seus outros aparelhos', syncing: 'Sincronizando...', syncFailed: 'Não sincronizou. Tente de novo.',
  },
  lock: { pro: 'Pro', proAi: 'Pro AI', cta: 'Veja o que o Pro AI adiciona' },
  sheet: {
    eyebrow: 'PRO AI',
    titles: {
      radar: 'Veja seu crescimento e o que ajustar primeiro',
      history: 'Veja o nome de todos que saíram',
      coach: 'Receba respostas com seus próprios números',
      create: 'Escreva posts com a sua voz',
      plan: 'Seu plano de posts de 30 dias',
      ask: 'Pergunte o que quiser ao seu coach',
      goals: 'Acompanhe uma meta e receba check-ins',
      insights: 'Veja quais fotos funcionam e por quê',
      csv: 'Exporte suas listas quantas vezes quiser',
    },
    included: 'No seu plano',
    leftCount: (n) => `${n} pessoas saíram entre as suas duas exportações. Veja cada nome, e quem sai da próxima vez.`,
    leftHidden: 'Nomes ocultos até você fazer o upgrade',
    bullets: [
      'Radar: seu crescimento e o que ajustar primeiro',
      'O nome de quem deixou de te seguir, também no celular e no iPad',
      'Um coach com IA que responde com seus números, dá nota aos posts e planeja 30 dias',
    ],
    monthly: 'Mensal',
    yearly: 'Anual',
    perMonth: (p) => `${p} por mês`,
    perYear: (p) => `${p} por ano`,
    yearlyNote: (m) => `Cerca de ${m} por mês`,
    firstMonth: (p) => `Seu primeiro mês custa ${p}`,
    cancel: 'Cancele quando quiser.',
    privacy: 'Seus seguidores nunca saem do seu navegador. O coach só recebe números e datas, nunca nomes de usuário.',
    start: 'Continuar para o pagamento',
    notNow: 'Agora não',
    error: 'Não foi possível iniciar o pagamento. Tente novamente em instantes.',
    legacyNote: 'Você já tem o Pro. O Pro AI adiciona o coach, com uso mensal generoso.',
  },
};

export function getStudioContent(locale: AppLocale): StudioContent {
  return locale === 'es' ? ES : locale === 'pt' ? PT : EN;
}
