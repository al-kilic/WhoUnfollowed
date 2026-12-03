import type { AppLocale } from '@/i18n/routing';
import type { OnboardingInput } from '@ig-tracker/core';

// Studio setup (/app/welcome), from the approved prototype (2026-12-03).
// No em dashes in anything a user sees.
type Opt<K extends string> = Record<K, string>;
type CardKey = 'left' | 'history' | 'radar' | 'read' | 'people' | 'plan';

export interface OnboardingContent {
  studio: string;
  proAi: string;
  skip: string;
  back: string;
  next: string;
  go: string;
  finish: string;
  goTo: (page: string) => string;
  seeResults: string;
  stepOf: (n: number) => string;
  hero: {
    welcomePro: [string, string];
    welcomeFree: [string, string];
    about: string;
    story: (name: string) => string;
    storyNoName: string;
    rhythm: string;
    start: (name: string) => string;
    startNoName: string;
    first: string;
    doneEyebrow: string;
    done: (name: string) => string;
    doneNoName: string;
  };
  welcome: {
    bodyPro: string;
    bodyFree: string;
    rows: [string, string][];
    privacy: string;
  };
  about: {
    hintPro: string;
    hintFree: string;
    name: string;
    optional: string;
    namePh: string;
    kind: string;
    niche: string;
    size: string;
    goal: string;
    kinds: Opt<OnboardingInput['kind']>;
    niches: Opt<OnboardingInput['niche']>;
    sizes: Opt<OnboardingInput['size']>;
    goals: Opt<OnboardingInput['goal']>;
    left: (done: number) => string;
    oneLeft: string;
  };
  story: {
    intro: string;
    yes: string;
    yesSub: string;
    no: string;
    noSub: string;
    drop: string;
    choose: string;
    change: string;
    picked: string;
    steps: [string, string, string];
    guide: string;
    remind: string;
    remindSub: string;
    pick: string;
  };
  rhythm: {
    intro: string;
    often: string;
    which: string;
    freqs: Opt<OnboardingInput['freq']>;
    days: [string, string][];
    when: (freq: 'week' | '2weeks' | 'month', day: string) => string;
    line: (when: string) => string;
    off: string;
    stop: string;
  };
  start: {
    hint: (goal: string) => string;
    hintNone: string;
    badge: string;
    cards: Record<CardKey, { title: string; body: string; page: string }>;
    tease: string;
  };
  feedback: {
    intro: string;
    who: string;
    whoSub: string;
    label: string;
    ph: string;
    send: string;
    sending: string;
    thanks: (name: string) => string;
    failed: string;
    later: string;
  };
  done: {
    story: string;
    storyPicked: string;
    storyLater: string;
    storyTomorrow: string;
    checkins: string;
    checkinsOn: (when: string) => string;
    checkinsOff: string;
    note: string;
    noteSub: string;
  };
  saveFailed: string;
}

const en: OnboardingContent = {
  studio: 'Studio',
  proAi: 'PRO AI',
  skip: 'Skip for now',
  back: 'Back',
  next: 'Continue',
  go: 'Let’s go',
  finish: 'Finish',
  goTo: (page) => `Go to ${page}`,
  seeResults: 'See my results',
  stepOf: (n) => `Step ${n} of 5`,
  hero: {
    welcomePro: ['Pro AI is on', 'Let’s set up your coach'],
    welcomeFree: ['Welcome', 'Let’s set up your Studio'],
    about: 'About you',
    story: (name) => `${name}, let’s see your whole story`,
    storyNoName: 'Your whole story',
    rhythm: 'Your check-in rhythm',
    start: (name) => `${name}, start here`,
    startNoName: 'Where to start',
    first: 'You’re one of the first',
    doneEyebrow: 'All done',
    done: (name) => `You’re set, ${name}`,
    doneNoName: 'You’re set',
  },
  welcome: {
    bodyPro: 'Three quick things so your coach knows your account from its very first read. About a minute, and you can skip any of it.',
    bodyFree: 'Three quick things so Studio fits the way you use Instagram. About a minute, and you can skip any of it.',
    rows: [
      ['About you', 'Your name and your account, in 4 taps'],
      ['Your whole history', 'Now, or when Instagram sends it'],
      ['Your check-in rhythm', 'We nudge you, you stay in control'],
    ],
    privacy: 'Your Instagram export never leaves this browser. What you tell us here only shapes Studio for you.',
  },
  about: {
    hintPro: 'Your coach uses this in every read and answer. Pick what fits, change it any time.',
    hintFree: 'This shapes what Studio shows you first. Pick what fits, change it any time.',
    name: 'What should we call you?',
    optional: '(optional)',
    namePh: 'Your first name',
    kind: 'What kind of account is it?',
    niche: 'What do you post about?',
    size: 'Roughly how many followers?',
    goal: 'What matters most right now?',
    kinds: { personal: 'Personal', creator: 'Creator', business: 'Business', brand: 'Brand' },
    niches: { photo: 'Photo and video', fitness: 'Fitness', food: 'Food', fashion: 'Fashion and beauty', travel: 'Travel', art: 'Art and design', other: 'Something else' },
    sizes: { under1k: 'Under 1k', '1k': '1k to 10k', '10k': '10k to 100k', '100k': '100k+' },
    goals: { left: 'See who left', grow: 'Grow followers', cleanup: 'Clean up who I follow', plan: 'Plan my content' },
    left: (done) => `Answer all four questions to continue (${done} of 4 done)`,
    oneLeft: 'One more answer to continue',
  },
  story: {
    intro: 'Instagram’s full, all-time export shows your whole story: every follower, your posts, and Instagram’s own numbers. Do you have it?',
    yes: 'Yes, I have it',
    yesSub: 'Add the ZIP now, read in this browser',
    no: 'Not yet',
    noSub: 'Ask Instagram now, it can take up to a day',
    drop: 'Drop your export ZIP here',
    choose: 'Choose file',
    change: 'Change',
    picked: 'Opens right after setup, read in this browser.',
    steps: [
      'In Instagram, open Accounts Center, then Download your information',
      'Pick All time and the JSON format',
      'Instagram emails you when it’s ready',
    ],
    guide: 'See the guide with pictures',
    remind: 'Remind me tomorrow to add it',
    remindSub: 'One email, nothing else',
    pick: 'Pick one to continue',
  },
  rhythm: {
    intro: 'Instagram doesn’t let any app check your followers for you. So we send a short email when it’s time for a fresh export, and Studio shows what changed.',
    often: 'How often?',
    which: 'Which day?',
    freqs: { week: 'Every week', '2weeks': 'Every 2 weeks', month: 'Every month', off: 'Off' },
    days: [['Mo', 'Monday'], ['Tu', 'Tuesday'], ['We', 'Wednesday'], ['Th', 'Thursday'], ['Fr', 'Friday'], ['Sa', 'Saturday'], ['Su', 'Sunday']],
    when: (freq, day) => (freq === 'week' ? `every ${day}` : freq === '2weeks' ? `every other ${day}` : `on the first ${day} of each month`),
    line: (when) => `We’ll email you ${when}, at the address you signed up with.`,
    off: 'No reminders for now. Turn them on any time in You.',
    stop: 'Every reminder has a one-click stop. Change it any time in You.',
  },
  start: {
    hint: (goal) => `Picked for “${goal}”. Each one opens the right page in Studio.`,
    hintNone: 'Each one opens the right page in Studio.',
    badge: 'START HERE',
    cards: {
      left: { title: 'See who unfollowed you', body: 'Your newest export side by side with the one before.', page: 'Results' },
      history: { title: 'Watch changes over time', body: 'Every export you add builds your history, week by week.', page: 'History' },
      radar: { title: 'Find who doesn’t follow back', body: 'Sort the people you follow by who never followed you.', page: 'Radar' },
      read: { title: 'Get your coach’s read', body: 'What your numbers say, and the one thing to do this week.', page: 'Today' },
      people: { title: 'See who is drifting away', body: 'Radar flags followers who went quiet before they leave.', page: 'Radar' },
      plan: { title: 'Plan next week’s posts', body: 'Ideas and a posting plan built on what works for you.', page: 'Plan' },
    },
    tease: 'Pro AI adds a coach that reads your exports and tells you what to post next. It’s in Studio when you want it.',
  },
  feedback: {
    intro: 'Studio is new and shaped by the people using it. What’s missing? What would make you open it every week?',
    who: 'Alan, founder',
    whoSub: 'I read every message and reply by email.',
    label: 'Your idea or wish (optional)',
    ph: 'I wish Studio could...',
    send: 'Send to Alan',
    sending: 'Sending...',
    thanks: (name) => `Thanks${name ? `, ${name}` : ''}. It’s on its way to Alan.`,
    failed: 'That didn’t send. Try again in a moment.',
    later: 'Later, the Feedback button in Studio’s menu reaches Alan the same way.',
  },
  done: {
    story: 'Your whole history',
    storyPicked: 'Opens right after this, read in this browser.',
    storyLater: 'Add it any time from the upload box.',
    storyTomorrow: 'We’ll remind you tomorrow to add it.',
    checkins: 'Check-ins',
    checkinsOn: (when) => `An email ${when}.`,
    checkinsOff: 'Off for now. Turn them on any time in You.',
    note: 'A note from Alan',
    noteSub: 'It’s in your inbox. Reply with anything.',
  },
  saveFailed: 'We couldn’t save that. Check your connection and try again.',
};

const es: OnboardingContent = {
  studio: 'Studio',
  proAi: 'PRO AI',
  skip: 'Omitir por ahora',
  back: 'Atrás',
  next: 'Continuar',
  go: 'Empezar',
  finish: 'Terminar',
  goTo: (page) => `Ir a ${page}`,
  seeResults: 'Ver mis resultados',
  stepOf: (n) => `Paso ${n} de 5`,
  hero: {
    welcomePro: ['Pro AI está activo', 'Vamos a preparar tu coach'],
    welcomeFree: ['Bienvenido', 'Vamos a preparar tu Studio'],
    about: 'Sobre ti',
    story: (name) => `${name}, veamos toda tu historia`,
    storyNoName: 'Toda tu historia',
    rhythm: 'Tu ritmo de revisión',
    start: (name) => `${name}, empieza aquí`,
    startNoName: 'Por dónde empezar',
    first: 'Eres de los primeros',
    doneEyebrow: 'Listo',
    done: (name) => `Todo listo, ${name}`,
    doneNoName: 'Todo listo',
  },
  welcome: {
    bodyPro: 'Tres cosas rápidas para que tu coach conozca tu cuenta desde su primera lectura. Un minuto, y puedes saltarte cualquiera.',
    bodyFree: 'Tres cosas rápidas para que Studio se adapte a cómo usas Instagram. Un minuto, y puedes saltarte cualquiera.',
    rows: [
      ['Sobre ti', 'Tu nombre y tu cuenta, en 4 toques'],
      ['Toda tu historia', 'Ahora, o cuando Instagram la envíe'],
      ['Tu ritmo de revisión', 'Te avisamos, tú decides'],
    ],
    privacy: 'Tu exportación de Instagram nunca sale de este navegador. Lo que nos cuentes aquí solo adapta Studio para ti.',
  },
  about: {
    hintPro: 'Tu coach lo usa en cada lectura y respuesta. Elige lo que encaje, puedes cambiarlo cuando quieras.',
    hintFree: 'Esto decide qué te muestra Studio primero. Elige lo que encaje, puedes cambiarlo cuando quieras.',
    name: '¿Cómo te llamamos?',
    optional: '(opcional)',
    namePh: 'Tu nombre',
    kind: '¿Qué tipo de cuenta es?',
    niche: '¿Sobre qué publicas?',
    size: '¿Cuántos seguidores, más o menos?',
    goal: '¿Qué te importa más ahora?',
    kinds: { personal: 'Personal', creator: 'Creador', business: 'Negocio', brand: 'Marca' },
    niches: { photo: 'Foto y video', fitness: 'Fitness', food: 'Comida', fashion: 'Moda y belleza', travel: 'Viajes', art: 'Arte y diseño', other: 'Otra cosa' },
    sizes: { under1k: 'Menos de 1k', '1k': '1k a 10k', '10k': '10k a 100k', '100k': '100k+' },
    goals: { left: 'Ver quién se fue', grow: 'Ganar seguidores', cleanup: 'Limpiar a quién sigo', plan: 'Planear mi contenido' },
    left: (done) => `Responde las cuatro preguntas para continuar (${done} de 4)`,
    oneLeft: 'Falta una respuesta para continuar',
  },
  story: {
    intro: 'La exportación completa de Instagram, de todo el tiempo, muestra toda tu historia: cada seguidor, tus publicaciones y los números de Instagram. ¿La tienes?',
    yes: 'Sí, la tengo',
    yesSub: 'Añade el ZIP ahora, se lee en este navegador',
    no: 'Todavía no',
    noSub: 'Pídela ahora, puede tardar hasta un día',
    drop: 'Suelta aquí tu ZIP',
    choose: 'Elegir archivo',
    change: 'Cambiar',
    picked: 'Se abre justo después, en este navegador.',
    steps: [
      'En Instagram, abre el Centro de cuentas y luego Descargar tu información',
      'Elige Desde el principio y el formato JSON',
      'Instagram te escribe cuando está lista',
    ],
    guide: 'Ver la guía con imágenes',
    remind: 'Recuérdame mañana añadirla',
    remindSub: 'Un correo, nada más',
    pick: 'Elige una para continuar',
  },
  rhythm: {
    intro: 'Instagram no deja que ninguna app revise tus seguidores por ti. Así que te enviamos un correo corto cuando toca una exportación nueva, y Studio te muestra qué cambió.',
    often: '¿Cada cuánto?',
    which: '¿Qué día?',
    freqs: { week: 'Cada semana', '2weeks': 'Cada 2 semanas', month: 'Cada mes', off: 'No' },
    days: [['Lu', 'lunes'], ['Ma', 'martes'], ['Mi', 'miércoles'], ['Ju', 'jueves'], ['Vi', 'viernes'], ['Sá', 'sábado'], ['Do', 'domingo']],
    when: (freq, day) => (freq === 'week' ? `cada ${day}` : freq === '2weeks' ? `un ${day} sí y otro no` : `el primer ${day} de cada mes`),
    line: (when) => `Te escribiremos ${when}, al correo con el que te registraste.`,
    off: 'Sin recordatorios por ahora. Actívalos cuando quieras en Tú.',
    stop: 'Cada recordatorio se puede parar con un clic. Cámbialo cuando quieras en Tú.',
  },
  start: {
    hint: (goal) => `Elegido para “${goal}”. Cada uno abre la página correcta de Studio.`,
    hintNone: 'Cada uno abre la página correcta de Studio.',
    badge: 'EMPIEZA AQUÍ',
    cards: {
      left: { title: 'Ver quién dejó de seguirte', body: 'Tu última exportación junto a la anterior.', page: 'Resultados' },
      history: { title: 'Ver los cambios en el tiempo', body: 'Cada exportación que añades crea tu historial, semana a semana.', page: 'Historial' },
      radar: { title: 'Encontrar quién no te sigue', body: 'Ordena a quienes sigues por quién nunca te siguió.', page: 'Radar' },
      read: { title: 'Lee el análisis de tu coach', body: 'Qué dicen tus números y lo único que hacer esta semana.', page: 'Hoy' },
      people: { title: 'Ver quién se está alejando', body: 'Radar marca seguidores que se callaron antes de irse.', page: 'Radar' },
      plan: { title: 'Planea tus posts de la semana', body: 'Ideas y un plan de publicación según lo que te funciona.', page: 'Plan' },
    },
    tease: 'Pro AI añade un coach que lee tus exportaciones y te dice qué publicar después. Está en Studio cuando lo quieras.',
  },
  feedback: {
    intro: 'Studio es nuevo y lo forman quienes lo usan. ¿Qué falta? ¿Qué haría que lo abrieras cada semana?',
    who: 'Alan, fundador',
    whoSub: 'Leo cada mensaje y respondo por correo.',
    label: 'Tu idea o deseo (opcional)',
    ph: 'Me gustaría que Studio...',
    send: 'Enviar a Alan',
    sending: 'Enviando...',
    thanks: (name) => `Gracias${name ? `, ${name}` : ''}. Ya va de camino a Alan.`,
    failed: 'No se envió. Inténtalo de nuevo en un momento.',
    later: 'Más adelante, el botón Comentarios del menú de Studio llega a Alan igual.',
  },
  done: {
    story: 'Toda tu historia',
    storyPicked: 'Se abre justo después, en este navegador.',
    storyLater: 'Añádela cuando quieras desde el cuadro de subida.',
    storyTomorrow: 'Te recordaremos mañana añadirla.',
    checkins: 'Revisiones',
    checkinsOn: (when) => `Un correo ${when}.`,
    checkinsOff: 'Desactivadas por ahora. Actívalas cuando quieras en Tú.',
    note: 'Una nota de Alan',
    noteSub: 'Está en tu bandeja. Responde con lo que sea.',
  },
  saveFailed: 'No pudimos guardarlo. Revisa tu conexión e inténtalo de nuevo.',
};

const pt: OnboardingContent = {
  studio: 'Studio',
  proAi: 'PRO AI',
  skip: 'Pular por agora',
  back: 'Voltar',
  next: 'Continuar',
  go: 'Vamos lá',
  finish: 'Concluir',
  goTo: (page) => `Ir para ${page}`,
  seeResults: 'Ver meus resultados',
  stepOf: (n) => `Passo ${n} de 5`,
  hero: {
    welcomePro: ['Pro AI ativo', 'Vamos configurar seu coach'],
    welcomeFree: ['Boas-vindas', 'Vamos configurar seu Studio'],
    about: 'Sobre você',
    story: (name) => `${name}, vamos ver toda a sua história`,
    storyNoName: 'Toda a sua história',
    rhythm: 'Seu ritmo de checagem',
    start: (name) => `${name}, comece aqui`,
    startNoName: 'Por onde começar',
    first: 'Você é um dos primeiros',
    doneEyebrow: 'Pronto',
    done: (name) => `Tudo pronto, ${name}`,
    doneNoName: 'Tudo pronto',
  },
  welcome: {
    bodyPro: 'Três coisas rápidas para seu coach conhecer sua conta desde a primeira leitura. Cerca de um minuto, e você pode pular qualquer uma.',
    bodyFree: 'Três coisas rápidas para o Studio combinar com o seu jeito de usar o Instagram. Cerca de um minuto, e você pode pular qualquer uma.',
    rows: [
      ['Sobre você', 'Seu nome e sua conta, em 4 toques'],
      ['Toda a sua história', 'Agora, ou quando o Instagram enviar'],
      ['Seu ritmo de checagem', 'A gente lembra, você decide'],
    ],
    privacy: 'Sua exportação do Instagram nunca sai deste navegador. O que você contar aqui só ajusta o Studio para você.',
  },
  about: {
    hintPro: 'Seu coach usa isso em cada leitura e resposta. Escolha o que combina, mude quando quiser.',
    hintFree: 'Isso define o que o Studio mostra primeiro. Escolha o que combina, mude quando quiser.',
    name: 'Como podemos chamar você?',
    optional: '(opcional)',
    namePh: 'Seu primeiro nome',
    kind: 'Que tipo de conta é?',
    niche: 'Sobre o que você posta?',
    size: 'Quantos seguidores, mais ou menos?',
    goal: 'O que importa mais agora?',
    kinds: { personal: 'Pessoal', creator: 'Criador', business: 'Negócio', brand: 'Marca' },
    niches: { photo: 'Foto e vídeo', fitness: 'Fitness', food: 'Comida', fashion: 'Moda e beleza', travel: 'Viagem', art: 'Arte e design', other: 'Outra coisa' },
    sizes: { under1k: 'Menos de 1k', '1k': '1k a 10k', '10k': '10k a 100k', '100k': '100k+' },
    goals: { left: 'Ver quem saiu', grow: 'Ganhar seguidores', cleanup: 'Limpar quem eu sigo', plan: 'Planejar meu conteúdo' },
    left: (done) => `Responda as quatro perguntas para continuar (${done} de 4)`,
    oneLeft: 'Falta uma resposta para continuar',
  },
  story: {
    intro: 'A exportação completa do Instagram, de todo o período, mostra toda a sua história: cada seguidor, seus posts e os números do próprio Instagram. Você já tem?',
    yes: 'Sim, já tenho',
    yesSub: 'Adicione o ZIP agora, lido neste navegador',
    no: 'Ainda não',
    noSub: 'Peça agora, pode levar até um dia',
    drop: 'Solte seu ZIP aqui',
    choose: 'Escolher arquivo',
    change: 'Trocar',
    picked: 'Abre logo depois da configuração, neste navegador.',
    steps: [
      'No Instagram, abra a Central de Contas e depois Baixar suas informações',
      'Escolha Todo o período e o formato JSON',
      'O Instagram avisa por e-mail quando estiver pronto',
    ],
    guide: 'Ver o guia com imagens',
    remind: 'Me lembre amanhã de adicionar',
    remindSub: 'Um e-mail, nada mais',
    pick: 'Escolha uma para continuar',
  },
  rhythm: {
    intro: 'O Instagram não deixa nenhum app checar seus seguidores por você. Então mandamos um e-mail curto quando for hora de uma exportação nova, e o Studio mostra o que mudou.',
    often: 'Com que frequência?',
    which: 'Qual dia?',
    freqs: { week: 'Toda semana', '2weeks': 'A cada 2 semanas', month: 'Todo mês', off: 'Desligado' },
    days: [['Se', 'segunda'], ['Te', 'terça'], ['Qa', 'quarta'], ['Qi', 'quinta'], ['Sx', 'sexta'], ['Sá', 'sábado'], ['Do', 'domingo']],
    when: (freq, day) => (freq === 'week' ? `toda ${day}` : freq === '2weeks' ? `uma ${day} sim, outra não` : `na primeira ${day} de cada mês`),
    line: (when) => `Vamos mandar um e-mail ${when}, para o endereço do seu cadastro.`,
    off: 'Sem lembretes por enquanto. Ative quando quiser em Você.',
    stop: 'Todo lembrete tem um botão para parar. Mude quando quiser em Você.',
  },
  start: {
    hint: (goal) => `Escolhido para “${goal}”. Cada um abre a página certa do Studio.`,
    hintNone: 'Cada um abre a página certa do Studio.',
    badge: 'COMECE AQUI',
    cards: {
      left: { title: 'Ver quem deixou de seguir você', body: 'Sua exportação mais nova lado a lado com a anterior.', page: 'Resultados' },
      history: { title: 'Acompanhar as mudanças', body: 'Cada exportação que você adiciona monta seu histórico, semana a semana.', page: 'Histórico' },
      radar: { title: 'Achar quem não segue de volta', body: 'Ordene quem você segue por quem nunca seguiu você.', page: 'Radar' },
      read: { title: 'Ler a análise do seu coach', body: 'O que seus números dizem, e a única coisa a fazer nesta semana.', page: 'Hoje' },
      people: { title: 'Ver quem está se afastando', body: 'O Radar marca seguidores que sumiram antes de sair.', page: 'Radar' },
      plan: { title: 'Planejar os posts da semana', body: 'Ideias e um plano de posts com base no que funciona para você.', page: 'Plano' },
    },
    tease: 'O Pro AI adiciona um coach que lê suas exportações e diz o que postar depois. Ele está no Studio quando você quiser.',
  },
  feedback: {
    intro: 'O Studio é novo e é moldado por quem usa. O que está faltando? O que faria você abrir toda semana?',
    who: 'Alan, fundador',
    whoSub: 'Leio cada mensagem e respondo por e-mail.',
    label: 'Sua ideia ou desejo (opcional)',
    ph: 'Eu queria que o Studio...',
    send: 'Enviar para o Alan',
    sending: 'Enviando...',
    thanks: (name) => `Obrigado${name ? `, ${name}` : ''}. Já está a caminho do Alan.`,
    failed: 'Não foi enviado. Tente de novo em instantes.',
    later: 'Depois, o botão Feedback no menu do Studio chega ao Alan do mesmo jeito.',
  },
  done: {
    story: 'Toda a sua história',
    storyPicked: 'Abre logo depois disto, neste navegador.',
    storyLater: 'Adicione quando quiser pela caixa de envio.',
    storyTomorrow: 'Vamos lembrar você amanhã de adicionar.',
    checkins: 'Checagens',
    checkinsOn: (when) => `Um e-mail ${when}.`,
    checkinsOff: 'Desligadas por enquanto. Ative quando quiser em Você.',
    note: 'Um recado do Alan',
    noteSub: 'Está na sua caixa de entrada. Responda com o que quiser.',
  },
  saveFailed: 'Não deu para salvar. Verifique sua conexão e tente de novo.',
};

const CONTENT: Record<AppLocale, OnboardingContent> = { en, es, pt };

export function getOnboardingContent(locale: AppLocale): OnboardingContent {
  return CONTENT[locale] ?? en;
}

export type { CardKey };
