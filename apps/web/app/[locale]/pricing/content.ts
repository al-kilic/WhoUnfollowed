import type { AppLocale } from '@/i18n/routing';

// Display copy for /pricing, per locale. Plain data (not next-intl catalogs),
// like the other marketing content modules in this codebase.
//
// The page sells one thing, Pro AI, as the upgrade from the free check (founder,
// 2027-01-02: "Free is not a package"). Templates use {placeholders} instead of
// functions, because this object is passed from a Server to a Client Component.
export type FeatureKind = 'left' | 'radar' | 'coach' | 'check' | 'plan';
// true = included, false = not included, text = how much.
export type Cell = boolean | string;

export interface PricingContent {
  headline: string;
  subhead: string;
  freeAsk: string;
  freeCta: string;
  // The picture of followers around a profile photo.
  orbitAlt: string;
  unfollowed: string;
  card: {
    title: string;
    beta: string;
    payLabel: string;
    yearly: string;
    monthly: string;
    save: string; // {pct}
    yearlyNote: string; // {price} = the yearly price over 12 months
    monthlyNote: string;
    perYear: string;
    perMonth: string;
    cta: string; // {price}
    note: string;
    get: { kind: FeatureKind | 'remind' | 'keep'; h: string }[]; // one short line each
  };
  features: {
    title: string;
    note: string;
    items: { kind: FeatureKind; h: string; p: string }[];
  };
  // Small examples from a made-up account, labelled as a sample on the page.
  sample: {
    leftTitle: string;
    leftTag: string;
    left: { handle: string; since: string }[];
    radarTitle: string;
    fixes: { h: string; p: string }[];
    ask: { q: string; a: string[] }[];
    draftLabel: string;
    draft: string;
    betterLabel: string;
    better: string;
    plan: { day: string; kind: string; idea: string }[];
  };
  compare: { title: string; free: string; pro: string; yes: string; no: string; rows: { label: string; free: Cell; pro: Cell }[] };
  faqTitle: string;
  endTitle: string;
  endNote: string; // {price}
  upgrade: string;
  ctaShort: string;
  seeFeatures: string;
  // First month offer for existing accounts. {first} and {price}.
  first: { notice: string; option: string; note: string; bar: string; then: string };
  cancelNote: string;
  // States other than "can buy".
  errorGeneric: string;
  redirecting: string;
  manageBilling: string;
  subscriberNote: string;
  memberNote: string;
  // Payments switched off (NEXT_PUBLIC_PAYMENTS_ENABLED=false).
  betaBadge: string;
  betaNote: string;
  ctaGoToDashboard: string;
  ctaTryProFree: string;
}

const EN: PricingContent = {
  headline: 'See who unfollowed you, and what to post next',
  subhead: "The free check shows who doesn't follow you back. Pro AI also names who left, shows what to fix on your account, and plans what to post next.",
  freeAsk: "Haven't checked yet?",
  freeCta: 'Start with the free check',
  orbitAlt: 'Example: followers around a profile photo, two of them have unfollowed',
  unfollowed: 'Unfollowed you',
  card: {
    title: 'Upgrade to Pro AI', beta: 'Beta', payLabel: 'How to pay', yearly: 'Yearly', monthly: 'Monthly', save: 'Save {pct}%',
    yearlyNote: '{price} a month', monthlyNote: 'Renews each month', perYear: 'a year', perMonth: 'a month',
    cta: 'Get Pro AI for {price}', note: 'Cancel any time. We never ask for your Instagram password.',
    get: [
      { kind: 'left', h: 'See exactly who unfollowed you, by name' },
      { kind: 'radar', h: 'Know what to fix first on your account' },
      { kind: 'coach', h: 'Ask your AI coach what to post next' },
      { kind: 'check', h: 'Know if a post is good before it goes out' },
      { kind: 'plan', h: 'Get 30 days of post ideas for your niche' },
      { kind: 'remind', h: 'Reminders to post and to check who left' },
      { kind: 'keep', h: 'Unlimited exports, synced to phone and iPad' },
    ],
  },
  features: {
    title: 'What Pro AI does for you',
    note: 'Sample account with stock photos. Post checks and plans are for Instagram.',
    items: [
      { kind: 'left', h: 'See who unfollowed you', p: 'Upload a new export and you get the name of everyone who left since the last one, and when they first followed you.' },
      { kind: 'radar', h: 'Find out what to fix', p: 'Radar charts the followers you gained and lost, then lists what to fix on your account, biggest impact first.' },
      { kind: 'coach', h: 'Ask the AI coach', p: 'It knows your follower counts, your niche, your goal and the posts you checked. Tap a question to see an answer.' },
      { kind: 'check', h: 'Score a post before you publish', p: 'Paste your caption. You get a score out of 100, what is holding the post back, and a stronger first line.' },
      { kind: 'plan', h: 'Get 30 days of post ideas', p: 'You say your niche and which days you can post. You get a Reel, carousel or photo idea for each one.' },
    ],
  },
  sample: {
    leftTitle: 'Unfollowed you since June', leftTag: 'Left',
    left: [
      { handle: '@mio.travels', since: 'Followed you in Jun 2023' },
      { handle: '@oak.and.ash', since: 'Followed you in Jan 2024' },
      { handle: '@lena.frames', since: 'Followed you in Mar 2023' },
      { handle: '@viv.runs', since: 'Followed you in Sep 2025' },
    ],
    radarTitle: 'What to fix, in order',
    fixes: [
      { h: 'You lost 41 followers in 9 days', p: 'Look at what you posted in those days.' },
      { h: '126 accounts you followed 2+ years ago never followed back', p: 'Unfollowing them is the safest cleanup.' },
      { h: '23 private accounts never accepted your request', p: 'Cancel the old requests.' },
    ],
    ask: [
      { q: 'Why did people leave after summer?', a: ['You posted once in July and August.', 'People who found you through old posts had nothing new to stay for.'] },
      { q: 'Should I post more Reels?', a: ['Your Oct 1 Reel brought 19 new followers.', 'Your Oct 22 carousel brought 52, and 410 saves.'] },
    ],
    draftLabel: 'Your first line', draft: 'Some photos from Sintra last weekend',
    betterLabel: 'A stronger one', better: 'My Sintra roll came out green. Here is the fix.',
    plan: [
      { day: 'Tue', kind: 'Tuesday, a Reel', idea: 'Rating Portra at 200 vs 400, side by side' },
      { day: 'Thu', kind: 'Thursday, a carousel', idea: 'My Sintra roll came out green, and the fix' },
      { day: 'Sat', kind: 'Saturday, a photo', idea: 'One frame from the green roll that I still like' },
      { day: 'Tue', kind: 'Tuesday, a Reel', idea: 'Metering for shade in 20 seconds' },
      { day: 'Thu', kind: 'Thursday, a carousel', idea: 'Five settings I check before every roll' },
      { day: 'Sat', kind: 'Saturday, a photo', idea: 'A frame I got right' },
    ],
  },
  compare: {
    title: 'What the upgrade adds', free: 'Free check', pro: 'Pro AI', yes: 'Included', no: 'Not included',
    rows: [
      { label: "Who doesn't follow you back", free: true, pro: true },
      { label: 'The name of everyone who unfollowed you', free: false, pro: true },
      { label: 'Radar: growth charts and what to fix', free: 'First 2 fixes', pro: 'Everything' },
      { label: 'AI coach, post scores and 30-day plan', free: false, pro: true },
      { label: 'Reminders', free: 'To check again', pro: 'To check and post' },
      { label: 'Sync to your phone, tablet and computer', free: false, pro: true },
      { label: 'Exports you can save', free: '1, or 2 with an account', pro: 'Unlimited' },
      { label: 'List downloads (CSV)', free: '1', pro: 'Unlimited' },
    ],
  },
  faqTitle: 'Questions',
  endTitle: 'See who left since last time',
  endNote: '{price}. Cancel any time.',
  upgrade: 'Upgrade to Pro AI', ctaShort: 'Get Pro AI',
  seeFeatures: 'See all features',
  first: { notice: 'You already have an account, so your first month of Pro AI is {first}.', option: 'First month, then {price}', note: 'Then {price} a month. Cancel any time.', bar: '{first} for your first month', then: 'Then {price} a month' }, cancelNote: 'Cancel any time',
  errorGeneric: 'Something went wrong. Please try again.',
  redirecting: 'Redirecting...',
  manageBilling: 'Manage billing', subscriberNote: "You're on Pro AI. Change plan, card or cancel in billing.",
  memberNote: 'You are an Insider. Thank you.',
  betaBadge: 'Pro is free during beta. Try everything for now.',
  betaNote: 'No credit card required during beta.',
  ctaGoToDashboard: 'Go to dashboard', ctaTryProFree: 'Try Pro free',
};

const ES: PricingContent = {
  headline: 'Mira quién te dejó de seguir y qué publicar ahora',
  subhead: 'La revisión gratis muestra quién no te sigue de vuelta. Pro AI también te dice quién se fue, qué arreglar en tu cuenta y qué publicar después.',
  freeAsk: '¿Aún no lo has revisado?',
  freeCta: 'Empieza con la revisión gratis',
  orbitAlt: 'Ejemplo: seguidores alrededor de una foto de perfil, dos de ellos dejaron de seguir',
  unfollowed: 'Te dejó de seguir',
  card: {
    title: 'Pásate a Pro AI', beta: 'Beta', payLabel: 'Cómo pagar', yearly: 'Anual', monthly: 'Mensual', save: 'Ahorra {pct}%',
    yearlyNote: '{price} al mes', monthlyNote: 'Se renueva cada mes', perYear: 'al año', perMonth: 'al mes',
    cta: 'Obtener Pro AI por {price}', note: 'Cancela cuando quieras. Nunca pedimos tu contraseña.',
    get: [
      { kind: 'left', h: 'Mira quién te dejó de seguir, con nombre' },
      { kind: 'radar', h: 'Descubre qué arreglar primero en tu cuenta' },
      { kind: 'coach', h: 'Pregunta al coach con IA qué publicar' },
      { kind: 'check', h: 'Sabe si un post es bueno antes de subirlo' },
      { kind: 'plan', h: '30 días de ideas de posts para tu nicho' },
      { kind: 'remind', h: 'Avisos para publicar y ver quién se fue' },
      { kind: 'keep', h: 'Exportaciones ilimitadas, en móvil y iPad' },
    ],
  },
  features: {
    title: 'Lo que Pro AI hace por ti',
    note: 'Cuenta de ejemplo con fotos de archivo. Las revisiones y los planes son para Instagram.',
    items: [
      { kind: 'left', h: 'Mira quién te dejó de seguir', p: 'Sube una nueva exportación y ves el nombre de todos los que se fueron desde la anterior, y cuándo empezaron a seguirte.' },
      { kind: 'radar', h: 'Descubre qué arreglar', p: 'Radar muestra los seguidores que ganaste y perdiste, y lista qué arreglar en tu cuenta, primero lo que más impacta.' },
      { kind: 'coach', h: 'Pregunta al coach con IA', p: 'Conoce tus cifras de seguidores, tu nicho, tu objetivo y los posts que revisaste. Toca una pregunta para ver una respuesta.' },
      { kind: 'check', h: 'Puntúa un post antes de publicarlo', p: 'Pega tu texto. Recibes una nota sobre 100, qué frena al post y una primera línea más fuerte.' },
      { kind: 'plan', h: 'Recibe 30 días de ideas', p: 'Dices tu nicho y qué días puedes publicar. Recibes una idea de Reel, carrusel o foto para cada uno.' },
    ],
  },
  sample: {
    leftTitle: 'Te dejaron de seguir desde junio', leftTag: 'Se fue',
    left: [
      { handle: '@mio.travels', since: 'Te siguió en jun 2023' },
      { handle: '@oak.and.ash', since: 'Te siguió en ene 2024' },
      { handle: '@lena.frames', since: 'Te siguió en mar 2023' },
      { handle: '@viv.runs', since: 'Te siguió en sep 2025' },
    ],
    radarTitle: 'Qué arreglar, en orden',
    fixes: [
      { h: 'Perdiste 41 seguidores en 9 días', p: 'Mira qué publicaste esos días.' },
      { h: '126 cuentas que seguiste hace 2+ años nunca te siguieron', p: 'Dejarlas de seguir es la limpieza más segura.' },
      { h: '23 cuentas privadas nunca aceptaron tu solicitud', p: 'Cancela las solicitudes viejas.' },
    ],
    ask: [
      { q: '¿Por qué se fue gente tras el verano?', a: ['Publicaste una sola vez en julio y agosto.', 'Quienes te encontraron por posts viejos no tenían nada nuevo que ver.'] },
      { q: '¿Debería publicar más Reels?', a: ['Tu Reel del 1 de octubre trajo 19 seguidores nuevos.', 'Tu carrusel del 22 de octubre trajo 52, y 410 guardados.'] },
    ],
    draftLabel: 'Tu primera línea', draft: 'Unas fotos de Sintra del finde pasado',
    betterLabel: 'Una más fuerte', better: 'Mi carrete de Sintra salió verde. Así lo arreglé.',
    plan: [
      { day: 'Mar', kind: 'Martes, un Reel', idea: 'Portra a 200 y a 400, lado a lado' },
      { day: 'Jue', kind: 'Jueves, un carrusel', idea: 'Mi carrete de Sintra salió verde, y el arreglo' },
      { day: 'Sáb', kind: 'Sábado, una foto', idea: 'Una toma del carrete verde que aún me gusta' },
      { day: 'Mar', kind: 'Martes, un Reel', idea: 'Medir la luz en sombra en 20 segundos' },
      { day: 'Jue', kind: 'Jueves, un carrusel', idea: 'Cinco ajustes que reviso antes de cada carrete' },
      { day: 'Sáb', kind: 'Sábado, una foto', idea: 'Una toma que me salió bien' },
    ],
  },
  compare: {
    title: 'Lo que añade Pro AI', free: 'Revisión gratis', pro: 'Pro AI', yes: 'Incluido', no: 'No incluido',
    rows: [
      { label: 'Quién no te sigue de vuelta', free: true, pro: true },
      { label: 'El nombre de quien te dejó de seguir', free: false, pro: true },
      { label: 'Radar: crecimiento y qué arreglar', free: '2 arreglos', pro: 'Todo' },
      { label: 'Coach con IA, notas y plan de 30 días', free: false, pro: true },
      { label: 'Avisos', free: 'Revisar', pro: 'Revisar y publicar' },
      { label: 'Sincronizar móvil, tableta y ordenador', free: false, pro: true },
      { label: 'Exportaciones que guardas', free: '1, o 2 con cuenta', pro: 'Ilimitadas' },
      { label: 'Descargas de listas (CSV)', free: '1', pro: 'Ilimitadas' },
    ],
  },
  faqTitle: 'Preguntas',
  endTitle: 'Mira quién se fue desde la última vez',
  endNote: '{price}. Cancela cuando quieras.',
  upgrade: 'Pasarme a Pro AI', ctaShort: 'Obtener Pro AI',
  seeFeatures: 'Ver todas las funciones',
  first: { notice: 'Ya tienes una cuenta, así que tu primer mes de Pro AI cuesta {first}.', option: 'Primer mes, luego {price}', note: 'Después, {price} al mes. Cancela cuando quieras.', bar: '{first} el primer mes', then: 'Después, {price} al mes' }, cancelNote: 'Cancela cuando quieras',
  errorGeneric: 'Algo salió mal. Inténtalo de nuevo.',
  redirecting: 'Redirigiendo...',
  manageBilling: 'Gestionar pagos', subscriberNote: 'Ya tienes Pro AI. Cambia de plan, de tarjeta o cancela en pagos.',
  memberNote: 'Eres Insider. Gracias.',
  betaBadge: 'Pro es gratis durante la beta. Prueba todo por ahora.',
  betaNote: 'No se necesita tarjeta durante la beta.',
  ctaGoToDashboard: 'Ir al panel', ctaTryProFree: 'Probar Pro gratis',
};

const PT: PricingContent = {
  headline: 'Veja quem deixou de te seguir e o que postar agora',
  subhead: 'A checagem grátis mostra quem não te segue de volta. O Pro AI também diz quem saiu, o que ajustar na sua conta e o que postar depois.',
  freeAsk: 'Ainda não conferiu?',
  freeCta: 'Comece pela checagem grátis',
  orbitAlt: 'Exemplo: seguidores em volta de uma foto de perfil, dois deles deixaram de seguir',
  unfollowed: 'Deixou de te seguir',
  card: {
    title: 'Mude para o Pro AI', beta: 'Beta', payLabel: 'Como pagar', yearly: 'Anual', monthly: 'Mensal', save: 'Economize {pct}%',
    yearlyNote: '{price} por mês', monthlyNote: 'Renova todo mês', perYear: 'por ano', perMonth: 'por mês',
    cta: 'Assinar o Pro AI por {price}', note: 'Cancele quando quiser. Nunca pedimos sua senha.',
    get: [
      { kind: 'left', h: 'Veja quem deixou de te seguir, pelo nome' },
      { kind: 'radar', h: 'Descubra o que ajustar primeiro na conta' },
      { kind: 'coach', h: 'Pergunte ao coach com IA o que postar' },
      { kind: 'check', h: 'Saiba se um post é bom antes de publicar' },
      { kind: 'plan', h: '30 dias de ideias de posts para o seu nicho' },
      { kind: 'remind', h: 'Lembretes para postar e ver quem saiu' },
      { kind: 'keep', h: 'Exportações ilimitadas, no celular e iPad' },
    ],
  },
  features: {
    title: 'O que o Pro AI faz por você',
    note: 'Conta de exemplo com fotos de banco de imagens. Checagens e planos são para o Instagram.',
    items: [
      { kind: 'left', h: 'Veja quem deixou de te seguir', p: 'Envie uma nova exportação e veja o nome de todos que saíram desde a anterior, e quando começaram a te seguir.' },
      { kind: 'radar', h: 'Descubra o que ajustar', p: 'O Radar mostra os seguidores que você ganhou e perdeu e lista o que ajustar na conta, primeiro o que tem mais impacto.' },
      { kind: 'coach', h: 'Pergunte ao coach com IA', p: 'Ele conhece seus números de seguidores, seu nicho, sua meta e os posts que você checou. Toque numa pergunta para ver uma resposta.' },
      { kind: 'check', h: 'Dê uma nota ao post antes de publicar', p: 'Cole sua legenda. Você recebe uma nota de 0 a 100, o que está segurando o post e uma primeira linha mais forte.' },
      { kind: 'plan', h: 'Receba 30 dias de ideias', p: 'Você diz seu nicho e em quais dias pode postar. Recebe uma ideia de Reel, carrossel ou foto para cada um.' },
    ],
  },
  sample: {
    leftTitle: 'Deixaram de te seguir desde junho', leftTag: 'Saiu',
    left: [
      { handle: '@mio.travels', since: 'Te seguiu em jun 2023' },
      { handle: '@oak.and.ash', since: 'Te seguiu em jan 2024' },
      { handle: '@lena.frames', since: 'Te seguiu em mar 2023' },
      { handle: '@viv.runs', since: 'Te seguiu em set 2025' },
    ],
    radarTitle: 'O que ajustar, em ordem',
    fixes: [
      { h: 'Você perdeu 41 seguidores em 9 dias', p: 'Veja o que você postou nesses dias.' },
      { h: '126 contas que você seguiu há 2+ anos nunca seguiram de volta', p: 'Deixar de seguir essas é a limpeza mais segura.' },
      { h: '23 contas privadas nunca aceitaram seu pedido', p: 'Cancele os pedidos antigos.' },
    ],
    ask: [
      { q: 'Por que saiu gente depois do verão?', a: ['Você postou uma única vez em julho e agosto.', 'Quem te achou por posts antigos não tinha nada novo para ver.'] },
      { q: 'Devo postar mais Reels?', a: ['Seu Reel de 1º de outubro trouxe 19 seguidores novos.', 'Seu carrossel de 22 de outubro trouxe 52, e 410 salvamentos.'] },
    ],
    draftLabel: 'Sua primeira linha', draft: 'Umas fotos de Sintra no fim de semana',
    betterLabel: 'Uma mais forte', better: 'Meu filme de Sintra saiu verde. Veja como resolvi.',
    plan: [
      { day: 'Ter', kind: 'Terça, um Reel', idea: 'Portra em 200 e em 400, lado a lado' },
      { day: 'Qui', kind: 'Quinta, um carrossel', idea: 'Meu filme de Sintra saiu verde, e a solução' },
      { day: 'Sáb', kind: 'Sábado, uma foto', idea: 'Uma foto do filme verde de que ainda gosto' },
      { day: 'Ter', kind: 'Terça, um Reel', idea: 'Medir a luz na sombra em 20 segundos' },
      { day: 'Qui', kind: 'Quinta, um carrossel', idea: 'Cinco ajustes que confiro antes de cada filme' },
      { day: 'Sáb', kind: 'Sábado, uma foto', idea: 'Uma foto que eu acertei' },
    ],
  },
  compare: {
    title: 'O que o Pro AI acrescenta', free: 'Checagem grátis', pro: 'Pro AI', yes: 'Incluído', no: 'Não incluído',
    rows: [
      { label: 'Quem não te segue de volta', free: true, pro: true },
      { label: 'O nome de quem deixou de te seguir', free: false, pro: true },
      { label: 'Radar: crescimento e o que ajustar', free: '2 ajustes', pro: 'Tudo' },
      { label: 'Coach com IA, notas e plano de 30 dias', free: false, pro: true },
      { label: 'Lembretes', free: 'Checar', pro: 'Checar e postar' },
      { label: 'Sincronizar celular, tablet e computador', free: false, pro: true },
      { label: 'Exportações que você guarda', free: '1, ou 2 com conta', pro: 'Ilimitadas' },
      { label: 'Downloads de listas (CSV)', free: '1', pro: 'Ilimitados' },
    ],
  },
  faqTitle: 'Perguntas',
  endTitle: 'Veja quem saiu desde a última vez',
  endNote: '{price}. Cancele quando quiser.',
  upgrade: 'Mudar para o Pro AI', ctaShort: 'Assinar o Pro AI',
  seeFeatures: 'Ver todos os recursos',
  first: { notice: 'Você já tem uma conta, então seu primeiro mês de Pro AI custa {first}.', option: 'Primeiro mês, depois {price}', note: 'Depois, {price} por mês. Cancele quando quiser.', bar: '{first} no primeiro mês', then: 'Depois, {price} por mês' }, cancelNote: 'Cancele quando quiser',
  errorGeneric: 'Algo deu errado. Tente novamente.',
  redirecting: 'Redirecionando...',
  manageBilling: 'Gerenciar pagamento', subscriberNote: 'Você já tem o Pro AI. Troque de plano, de cartão ou cancele no pagamento.',
  memberNote: 'Você é Insider. Obrigado.',
  betaBadge: 'O Pro é grátis durante o beta. Experimente tudo por enquanto.',
  betaNote: 'Não precisa de cartão durante o beta.',
  ctaGoToDashboard: 'Ir para o painel', ctaTryProFree: 'Experimentar o Pro grátis',
};

const MAP: Record<AppLocale, PricingContent> = { en: EN, es: ES, pt: PT };
export const getPricingContent = (locale: AppLocale): PricingContent => MAP[locale];
