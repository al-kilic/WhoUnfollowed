import type { AppLocale } from '@/i18n/routing';
import { PRO_AI_PRICE_USD, PRO_AI_YEARLY_SAVE_PCT, TOPUP_PRICE_USD, TOPUP_VALID_MONTHS } from '@/lib/pricing';

/**
 * Pricing page FAQ, per locale.
 *
 * Lives in its own module (not inside PricingClient) so the server component in
 * page.tsx can emit FAQPage JSON-LD from the exact same source. Schema.org
 * markup must match the visible on-page text, and sharing one array per
 * locale is the only way to guarantee the two never drift apart.
 */
export interface PricingFaqItem {
  q: string;
  a: string;
}


const PRICING_FAQ_EN: PricingFaqItem[] = [
  {
    q: `What can I do without paying?`,
    a: `See who doesn't follow you back on Instagram, Threads and TikTok, sort that list, and download it once as a CSV. You don't need an account. Pro AI is the upgrade for seeing who left and getting help with your posts.`,
  },
  {
    q: `When will I see who unfollowed me?`,
    a: `After your second export. Instagram, Threads and TikTok don't keep a list of who left, so Studio finds them by comparing two of your exports. The coach can work with your first one straight away.`,
  },
  {
    q: `Do you need my password, and is my data safe?`,
    a: `We never ask for a password and have no connection to these apps. You upload the file you downloaded, and it is read in your browser. If you sync it, it is encrypted there before it leaves your device.`,
  },
  {
    q: `What does the AI see?`,
    a: `The numbers from your exports (counts and dates), your answers about your account, and the posts you ask it to check or write. Never your followers or their usernames. The AI providers we use don't train on it, and you can read, edit or delete what your coach remembers.`,
  },
  {
    q: `Is there a limit?`,
    a: `Exports you save, list downloads and Radar are unlimited. The AI has a generous monthly limit that most people never reach. If you do, you can refill a full month for $${TOPUP_PRICE_USD}, valid for ${TOPUP_VALID_MONTHS} months.`,
  },
  {
    q: `Does it work on my phone and iPad?`,
    a: `Yes, in the browser on any phone, tablet or computer, with no app to install. Sign in and your saved exports sync to that device. They are encrypted, so you enter your password once on each new one.`,
  },
  {
    q: `What does beta mean?`,
    a: `Now and then something may not work. We fix it fast and tell you, and nothing about your plan changes without notice.`,
  },
  {
    q: `Monthly or yearly, and can I cancel?`,
    a: `Both give you all of Pro AI and renew on their own. Yearly is $${PRO_AI_PRICE_USD.yearly}, ${PRO_AI_YEARLY_SAVE_PCT}% less than paying monthly, and adds our ebooks on growing your account. Cancel in two clicks from your account, and you keep Pro AI until the end of the time you paid for.`,
  },
];

const PRICING_FAQ_ES: PricingFaqItem[] = [
  {
    q: `¿Qué puedo hacer sin pagar?`,
    a: `Ver quién no te sigue de vuelta en Instagram, Threads y TikTok, ordenar esa lista y descargarla una vez en CSV. No necesitas una cuenta. Pro AI es la mejora para ver quién se fue y tener ayuda con tus posts.`,
  },
  {
    q: `¿Cuándo veré quién me dejó de seguir?`,
    a: `Después de tu segunda exportación. Instagram, Threads y TikTok no guardan una lista de quién se fue, así que Studio lo averigua comparando dos de tus exportaciones. El coach ya puede trabajar con la primera.`,
  },
  {
    q: `¿Necesitan mi contraseña? ¿Están seguros mis datos?`,
    a: `Nunca pedimos una contraseña ni tenemos conexión con estas apps. Subes el archivo que descargaste y se lee en tu navegador. Si lo sincronizas, se cifra ahí antes de salir de tu dispositivo.`,
  },
  {
    q: `¿Qué ve la IA?`,
    a: `Las cifras de tus exportaciones (conteos y fechas), tus respuestas sobre tu cuenta y los posts que le pidas revisar o escribir. Nunca tus seguidores ni sus nombres de usuario. Los proveedores de IA que usamos no entrenan con ello, y puedes leer, editar o borrar lo que tu coach recuerda.`,
  },
  {
    q: `¿Hay un límite?`,
    a: `Las exportaciones que guardas, las descargas de listas y Radar son ilimitados. La IA tiene un límite mensual generoso al que casi nadie llega. Si llegas, puedes recargar un mes completo por $${TOPUP_PRICE_USD}, válido durante ${TOPUP_VALID_MONTHS} meses.`,
  },
  {
    q: `¿Funciona en mi móvil y mi iPad?`,
    a: `Sí, en el navegador de cualquier móvil, tableta u ordenador, sin instalar una app. Inicia sesión y tus exportaciones guardadas se sincronizan en ese dispositivo. Están cifradas, así que escribes tu contraseña una vez en cada uno nuevo.`,
  },
  {
    q: `¿Qué significa beta?`,
    a: `De vez en cuando algo puede fallar. Lo arreglamos rápido y te avisamos, y nada de tu plan cambia sin aviso.`,
  },
  {
    q: `¿Mensual o anual? ¿Puedo cancelar?`,
    a: `Los dos te dan todo Pro AI y se renuevan solos. El anual cuesta $${PRO_AI_PRICE_USD.yearly}, un ${PRO_AI_YEARLY_SAVE_PCT}% menos que pagar cada mes, y suma nuestros ebooks para hacer crecer tu cuenta. Cancelas en dos clics desde tu cuenta y mantienes Pro AI hasta el final del periodo que pagaste.`,
  },
];

const PRICING_FAQ_PT: PricingFaqItem[] = [
  {
    q: `O que posso fazer sem pagar?`,
    a: `Ver quem não te segue de volta no Instagram, Threads e TikTok, organizar essa lista e baixá-la uma vez em CSV. Você não precisa de conta. O Pro AI é a melhoria para ver quem saiu e ter ajuda com seus posts.`,
  },
  {
    q: `Quando vou ver quem deixou de me seguir?`,
    a: `Depois da sua segunda exportação. Instagram, Threads e TikTok não guardam uma lista de quem saiu, então o Studio descobre comparando duas das suas exportações. O coach já pode trabalhar com a primeira.`,
  },
  {
    q: `Vocês precisam da minha senha? Meus dados estão seguros?`,
    a: `Nunca pedimos senha nem temos conexão com esses apps. Você envia o arquivo que baixou e ele é lido no seu navegador. Se você sincronizar, ele é criptografado ali antes de sair do seu aparelho.`,
  },
  {
    q: `O que a IA vê?`,
    a: `Os números das suas exportações (contagens e datas), suas respostas sobre a conta e os posts que você pedir para checar ou escrever. Nunca seus seguidores nem os nomes deles. Os provedores de IA não treinam com isso, e você pode ler, editar ou apagar o que o coach lembra.`,
  },
  {
    q: `Existe um limite?`,
    a: `As exportações que você guarda, os downloads de listas e o Radar são ilimitados. A IA tem um limite mensal generoso que quase ninguém atinge. Se você atingir, pode recarregar um mês inteiro por $${TOPUP_PRICE_USD}, válido por ${TOPUP_VALID_MONTHS} meses.`,
  },
  {
    q: `Funciona no meu celular e no iPad?`,
    a: `Sim, no navegador de qualquer celular, tablet ou computador, sem instalar um app. Entre na sua conta e as exportações guardadas sincronizam naquele aparelho. Elas são criptografadas, então você digita sua senha uma vez em cada aparelho novo.`,
  },
  {
    q: `O que significa beta?`,
    a: `De vez em quando algo pode falhar. Corrigimos rápido e avisamos, e nada no seu plano muda sem aviso.`,
  },
  {
    q: `Mensal ou anual? Posso cancelar?`,
    a: `Os dois dão todo o Pro AI e renovam sozinhos. O anual custa $${PRO_AI_PRICE_USD.yearly}, ${PRO_AI_YEARLY_SAVE_PCT}% menos do que pagar todo mês, e traz nossos ebooks para crescer sua conta. Você cancela em dois cliques na sua conta e continua com o Pro AI até o fim do período pago.`,
  },
];

export function getPricingFaq(locale: AppLocale): PricingFaqItem[] {
  if (locale === 'es') return PRICING_FAQ_ES;
  if (locale === 'pt') return PRICING_FAQ_PT;
  return PRICING_FAQ_EN;
}
