import type { AppLocale } from '@/i18n/routing';

// Studio > You > Settings: one page with every account setting, in sections.
export interface YouContent {
  sections: { profile: string; coach: string; memory: string; billing: string; notifications: string; calendar: string; privacy: string };
  email: string; emailBody: string; memberSince: string;
  accounts: string; accountsBody: string; lastExport: (d: string) => string; exports: (n: number) => string; noExport: string; add: string; added: string; update: string;
  language: string; languageBody: string;
  coachSub: string; accountType: string; niche: string; goal: string; notSet: string; types: Record<string, string>;
  coachEdit: string; goalRow: string; goalBody: string; openGoal: string; planRow: string; planBody: string; openPlan: string;
  plan: string; free: string; lifetime: string; renews: (d: string) => string; until: (d: string) => string; noRenew: string; usage: string; openUsage: string; manage: string; opening: string; billingError: string; upgrade: string; freeBody: string;
  tone: string; toneBody: string; length: string; days: string; daysBody: string; bestTime: string; bestTimeBody: string; anyTime: string; savedNote: string; saveError: string;
  brief: string; briefBody: string;
  postRemind: string; postRemindBody: string;
  hold: string; holdHint: string; deleting: string;
  use: { title: string; sub: string; resets: (d: string) => string; noReset: string; level: { low: string; mid: string; high: string; full: string }; refillReady: (d: string) => string; giftLeft: string; rulesTitle: string; rules: string[]; locked: string };
  refill: { cta: (price: string) => string; note: (months: number) => string; full: (n: number) => string; done: string; error: string; noPlan: string; getProAi: string };
  upgradeProBody: string;
  bill: { monthly: string; yearly: string; lifetime: string; lifetimeBase: string; earlyLifetime: string; legacy: string; generous: string; includes: string[]; yearlyUp: (price: string) => string; yearlyBody: (save: string) => string; switchYearly: string; youPay: string; refills: string; refillsVal: (price: string) => string; reads: string; readsVal: string; cancel: string; cancelVal: (d: string | null) => string; cancelBtn: string; freeTitle: string; freePrice: (m: string, y: string) => string; renewsOn: (d: string) => string; endsOn: (d: string) => string; keepPlan: string; cancelledVal: (d: string | null) => string; noRenew: string; insiderTitle: string; insiderBody: string; insiderCta: string; giftNote: string; legacyBody: (until: string | null) => string; trialNote: string };
  mem: { open: string; empty: string; more: (n: number) => string; never: string; editSub: string; guide: string; guideItems: string[]; unsaved: string };
  avatar: { change: string; title: string; body: string; upload: string; remove: string; error: string; privacy: string; link: string };
  notifSub: string; checkins: string; checkinsBody: string; news: string;
  saved: string; savedList: string[]; never: string; neverList: string[]; sync: string; security: string; danger: string;
  signedOut: string; signOut: string; signOutBody: string;
  early: { keepTitle: string; keep: string[]; offersTitle: string; offersBody: string; monthly: (p: string) => string; monthlyBody: string; yearly: (p: string) => string; yearlyBody: string; lifetime: (p: string) => string; lifetimeBody: string; subscribe: string; upgrade: string; whyTitle: string; why: string; sheet: (m: string, y: string) => string };
}

const EN: YouContent = {
  sections: { profile: 'Profile', coach: 'Coach', memory: 'Memory', billing: 'Plan and billing', notifications: 'Notifications', calendar: 'Calendar and reminders', privacy: 'Privacy and data' },
  email: 'Email', emailBody: 'You sign in with it. We never share it.', memberSince: 'Member since',
  accounts: 'Accounts', accountsBody: 'The exports in this browser. The coach reads their numbers.', lastExport: (d) => `last export ${d}`, exports: (n) => `${n} ${n === 1 ? 'export' : 'exports'}`, noExport: 'Upload an export to add it', add: 'Add', added: 'Added', update: 'Update',
  language: 'Language', languageBody: 'For the app and everything the coach writes.',
  coachSub: 'What the coach knows about your account', accountType: 'Account type', niche: 'Niche', goal: 'Goal', notSet: 'Not set yet', types: { personal: 'Personal', creator: 'Creator', business: 'Business' },
  coachEdit: 'Change any of it in Memory below. The coach reads Memory first.', goalRow: 'Measurable goal', goalBody: 'Target, deadline and check-ins.', openGoal: 'Open Goal', planRow: 'Posting setup', planBody: 'How often, which formats, photos on hand. Asked each time you make a plan.', openPlan: 'Open Plan',
  plan: 'Plan', free: 'Free', lifetime: 'Lifetime', renews: (d) => `Renews on ${d}. Cancel any time.`, until: (d) => `Until ${d}`, noRenew: 'Nothing to renew.', usage: 'Coach use', openUsage: 'See coach use', manage: 'Manage billing', opening: 'Opening...', billingError: 'Could not open billing. Try again.', upgrade: 'Get Pro AI', freeBody: 'Results and Radar stay free. Pro AI adds the coach, plans and checks.',
  tone: 'Tone', toneBody: 'The default when you write. Change it per post any time.', length: 'Length', days: 'Posting days', daysBody: 'The plan puts posts on these days.', bestTime: 'Best time to post', bestTimeBody: 'When you usually post. The coach plans around it.', anyTime: 'Any time', savedNote: 'Saved', saveError: 'Could not save. Try again.',
  use: { title: "This month's coach use", sub: 'How much of this month you have used. Short questions use very little.', resets: (d) => `Resets ${d}`, noReset: 'Never expires', level: { low: 'Plenty left this month', mid: 'About half of this month used', high: 'Most of this month used', full: "This month's coach use is used up" }, refillReady: (d) => `Refill ready, valid until ${d}`, giftLeft: 'Thank-you gift of coach use: still there, never expires', rulesTitle: 'How coach use works', rules: ['Every plan includes generous monthly use. It resets each month and does not roll over.', 'A short question uses much less than a long post check or a plan.', 'A refill is used after your monthly use and lasts 12 months.', 'If something fails, it does not count.'], locked: 'Pro AI includes generous monthly coach use. A short question uses very little, and it resets every month.' },
  refill: { cta: (p) => `Refill a full month for half price, ${p}`, note: (m) => `One-time. Used after your monthly use, valid ${m} months.`, full: (n) => `You have ${n} refills ready. You can add another once one is used up.`, done: 'Thanks. Your refill is being added.', error: 'Could not open checkout. Try again.', noPlan: 'Refills are for Pro AI plans. Get Pro AI to keep using your coach every month.', getProAi: 'Get Pro AI' },
  upgradeProBody: 'You keep your Pro features until your end date. Pro AI adds the coach, with generous use every month.',
  bill: { monthly: 'Monthly', yearly: 'Yearly', lifetime: 'Lifetime', lifetimeBase: 'Pro AI included (base plan)', earlyLifetime: 'Early Lifetime', legacy: 'Pro (one-time)', generous: 'Generous monthly coach use', includes: ['An AI read of every export', 'Memory, plans, checks and drafts', 'Every Radar chart and fix'], yearlyUp: (p) => `Yearly: $${p} a year, same coach use`, yearlyBody: (s) => `Saves $${s} a year.`, switchYearly: 'Switch', youPay: 'Your plan', refills: 'Refill', refillsVal: (p) => `A full month for half price, ${p}, only if you buy one`, reads: 'Reads of your export', readsVal: 'Included', cancel: 'Cancel', cancelVal: (d) => (d ? `Any time. You keep Pro AI until ${d}.` : 'Any time, in the billing portal.'), cancelBtn: 'Cancel plan', freeTitle: 'Pro AI', freePrice: (m, y) => `$${m} a month or $${y} a year`, renewsOn: (d) => `Renews ${d}`, endsOn: (d) => `Ends ${d}. It won't renew.`, keepPlan: 'Keep my plan', cancelledVal: (d) => (d ? `Cancelled. You keep Pro AI until ${d}.` : 'Cancelled.'), noRenew: 'Nothing to renew', insiderTitle: 'Insider price', insiderBody: 'Pro AI monthly at 60% off, for life. Applied at checkout.', insiderCta: 'Subscribe monthly', giftNote: 'Your thank-you gift of coach use is in your account. It never expires.', legacyBody: (d) => (d ? `Your Pro features stay until ${d}. Pro AI adds the coach with generous monthly use.` : 'Pro AI adds the coach with generous monthly use.'), trialNote: 'A small gift of coach use is in your account to try it. It never expires.' },
  mem: { open: 'Open full memory', empty: 'Nothing yet', more: (n) => `+${n} more`, never: 'Never your followers or their usernames.', editSub: 'The file your coach reads before every answer. Your lines win over the coach’s.', guide: 'How it is laid out', guideItems: ['## headings are sections', '- starts a note', 'Delete a line to make the coach forget it'], unsaved: 'Unsaved changes' },
  avatar: { change: 'Change avatar', title: 'Pick your avatar', body: 'An animal, or a photo of your own.', upload: 'Upload a photo', remove: 'Remove photo', error: 'Could not read that image. Try another one.', privacy: 'Your photo is resized here and stays in this browser.', link: 'Change avatar' },
  hold: 'Hold to delete account', holdHint: 'Press and hold for 3 seconds. Let go to stop.', deleting: 'Deleting...',
  brief: 'Weekly brief', briefBody: 'An email when the new brief is out. Once a week.',
  postRemind: 'Posting-day reminder', postRemindBody: 'An email on the days you post, with the post your plan has for that day.',
  notifSub: 'Email only. No push, no SMS.', checkins: 'Goal check-ins', checkinsBody: 'How often, and on which day. Set in Goal.', news: 'Product news',
  saved: 'Saved to your account', savedList: ['Your memory', 'Numbers from each export (counts, never names)', 'Posts you log and their results', 'How much coach use you used (never what you asked)'],
  never: 'Never saved, never sent', neverList: ["Your followers' usernames", 'Your export ZIP file', 'Your Instagram password (we never ask)'],
  sync: 'Cloud sync', security: 'Password', danger: 'Delete account',
  signedOut: 'Sign in to see your settings. Results and Radar work without an account.',
  early: {
    keepTitle: 'What you keep, for life',
    keep: ['Every Pro feature: Radar fixes, growth and people', 'Cloud sync across your devices', 'Unlimited exports and history'],
    offersTitle: 'Your early member prices',
    offersBody: 'You backed us before the coach existed, so the coach costs you less.',
    monthly: (p) => `Pro AI monthly, ${p} a month`,
    monthlyBody: '60% off, for as long as you stay subscribed.',
    yearly: (p) => `Pro AI yearly, ${p} a year`,
    yearlyBody: 'The lowest price on the coach, for as long as you stay subscribed.',
    lifetime: (p) => `Lifetime with Pro AI, ${p} once`,
    lifetimeBody: '$100 off, until Lifetime stops selling on December 31. The coach for life, nothing to renew.',
    subscribe: 'Subscribe',
    upgrade: 'Upgrade',
    whyTitle: 'Why the coach costs extra',
    why: 'Reading your export and every Pro feature run in your browser, so they cost us nothing to keep forever. Every coach answer runs on servers we pay for, every month, so it needs a plan that keeps paying for it.',
    sheet: (m, y) => `Early Lifetime price: ${m} a month or ${y} a year. Applied at checkout.`,
  },
  signOut: 'Sign out', signOutBody: 'Signs you out on this browser.',
};

const ES: YouContent = {
  sections: { profile: 'Perfil', coach: 'Coach', memory: 'Memoria', billing: 'Plan y facturación', notifications: 'Notificaciones', calendar: 'Calendario y avisos', privacy: 'Privacidad y datos' },
  email: 'Email', emailBody: 'Con él inicias sesión. Nunca lo compartimos.', memberSince: 'Miembro desde',
  accounts: 'Cuentas', accountsBody: 'Las exportaciones de este navegador. El coach lee sus números.', lastExport: (d) => `última exportación ${d}`, exports: (n) => `${n} ${n === 1 ? 'exportación' : 'exportaciones'}`, noExport: 'Sube una exportación para añadirla', add: 'Añadir', added: 'Añadida', update: 'Actualizar',
  language: 'Idioma', languageBody: 'Para la app y todo lo que escribe el coach.',
  coachSub: 'Lo que el coach sabe de tu cuenta', accountType: 'Tipo de cuenta', niche: 'Nicho', goal: 'Objetivo', notSet: 'Sin definir', types: { personal: 'Personal', creator: 'Creador', business: 'Negocio' },
  coachEdit: 'Cambia lo que quieras en Memoria, abajo. El coach lee la Memoria primero.', goalRow: 'Objetivo medible', goalBody: 'Meta, fecha límite y seguimientos.', openGoal: 'Abrir Objetivo', planRow: 'Cómo publicas', planBody: 'Con qué frecuencia, qué formatos, fotos disponibles. Se pregunta cada vez que haces un plan.', openPlan: 'Abrir Plan',
  plan: 'Plan', free: 'Gratis', lifetime: 'De por vida', renews: (d) => `Se renueva el ${d}. Cancela cuando quieras.`, until: (d) => `Hasta el ${d}`, noRenew: 'Nada que renovar.', usage: 'Uso del coach', openUsage: 'Ver uso del coach', manage: 'Gestionar pagos', opening: 'Abriendo...', billingError: 'No se pudo abrir la facturación. Inténtalo de nuevo.', upgrade: 'Obtener Pro AI', freeBody: 'Resultados y Radar siguen gratis. Pro AI añade el coach, los planes y las revisiones.',
  tone: 'Tono', toneBody: 'El valor por defecto al escribir. Cámbialo en cada publicación cuando quieras.', length: 'Largo', days: 'Días de publicación', daysBody: 'El plan pone publicaciones en estos días.', bestTime: 'Mejor hora para publicar', bestTimeBody: 'Cuando sueles publicar. El coach planifica con eso.', anyTime: 'Cualquier hora', savedNote: 'Guardado', saveError: 'No se pudo guardar. Inténtalo de nuevo.',
  use: { title: 'Uso del coach este mes', sub: 'Cuánto del mes llevas usado. Las preguntas cortas usan muy poco.', resets: (d) => `Se renueva el ${d}`, noReset: 'Nunca vence', level: { low: 'Te queda mucho este mes', mid: 'Llevas cerca de la mitad del mes', high: 'Llevas usada la mayor parte del mes', full: 'Ya usaste el coach de este mes' }, refillReady: (d) => `Recarga lista, válida hasta el ${d}`, giftLeft: 'Regalo de uso del coach: sigue ahí, nunca vence', rulesTitle: 'Cómo funciona el uso del coach', rules: ['Cada plan incluye un uso mensual generoso. Se renueva cada mes y no se acumula.', 'Una pregunta corta usa mucho menos que una revisión larga o un plan.', 'Una recarga se usa después de tu uso mensual y dura 12 meses.', 'Si algo falla, no cuenta.'], locked: 'Pro AI incluye un uso mensual generoso del coach. Una pregunta corta usa muy poco, y se renueva cada mes.' },
  refill: { cta: (p) => `Recarga un mes completo a mitad de precio, ${p}`, note: (m) => `Pago único. Se usa después de tu uso mensual, válida ${m} meses.`, full: (n) => `Tienes ${n} recargas listas. Podrás añadir otra cuando se termine una.`, done: 'Gracias. Estamos añadiendo tu recarga.', error: 'No se pudo abrir el pago. Inténtalo de nuevo.', noPlan: 'Las recargas son para los planes Pro AI. Obtén Pro AI para seguir usando tu coach cada mes.', getProAi: 'Obtener Pro AI' },
  upgradeProBody: 'Mantienes tus funciones Pro hasta tu fecha de fin. Pro AI suma el coach, con un uso generoso cada mes.',
  bill: { monthly: 'Mensual', yearly: 'Anual', lifetime: 'De por vida', lifetimeBase: 'Pro AI incluido (plan base)', earlyLifetime: 'De por vida (primeros)', legacy: 'Pro (pago único)', generous: 'Uso mensual generoso del coach', includes: ['Una lectura con IA de cada exportación', 'Memoria, planes, revisiones y borradores', 'Todos los gráficos y arreglos del Radar'], yearlyUp: (p) => `Anual: $${p} al año, el mismo uso del coach`, yearlyBody: (s) => `Ahorras $${s} al año.`, switchYearly: 'Cambiar', youPay: 'Tu plan', refills: 'Recarga', refillsVal: (p) => `Un mes completo a mitad de precio, ${p}, solo si compras una`, reads: 'Lecturas de tu exportación', readsVal: 'Incluidas', cancel: 'Cancelar', cancelVal: (d) => (d ? `Cuando quieras. Mantienes Pro AI hasta el ${d}.` : 'Cuando quieras, en el portal de pagos.'), cancelBtn: 'Cancelar plan', freeTitle: 'Pro AI', freePrice: (m, y) => `$${m} al mes o $${y} al año`, renewsOn: (d) => `Se renueva el ${d}`, endsOn: (d) => `Termina el ${d}. No se renovará.`, keepPlan: 'Mantener mi plan', cancelledVal: (d) => (d ? `Cancelado. Mantienes Pro AI hasta el ${d}.` : 'Cancelado.'), noRenew: 'Nada que renovar', insiderTitle: 'Precio Insider', insiderBody: 'Pro AI mensual con 60% de descuento, de por vida. Se aplica al pagar.', insiderCta: 'Suscribirme mensual', giftNote: 'Tu regalo de uso del coach está en tu cuenta. Nunca vence.', legacyBody: (d) => (d ? `Tus funciones Pro siguen hasta el ${d}. Pro AI suma el coach con un uso mensual generoso.` : 'Pro AI suma el coach con un uso mensual generoso.'), trialNote: 'Tienes un pequeño regalo de uso del coach para probarlo. Nunca vence.' },
  mem: { open: 'Abrir la memoria completa', empty: 'Nada todavía', more: (n) => `+${n} más`, never: 'Nunca tus seguidores ni sus nombres de usuario.', editSub: 'El archivo que tu coach lee antes de cada respuesta. Tus líneas mandan sobre las del coach.', guide: 'Cómo está organizada', guideItems: ['## los títulos son secciones', '- empieza una nota', 'Borra una línea para que el coach la olvide'], unsaved: 'Cambios sin guardar' },
  avatar: { change: 'Cambiar avatar', title: 'Elige tu avatar', body: 'Un animal o una foto tuya.', upload: 'Subir una foto', remove: 'Quitar foto', error: 'No se pudo leer esa imagen. Prueba con otra.', privacy: 'Tu foto se reduce aquí y se queda en este navegador.', link: 'Cambiar avatar' },
  hold: 'Mantén pulsado para eliminar la cuenta', holdHint: 'Mantén pulsado 3 segundos. Suelta para parar.', deleting: 'Eliminando...',
  brief: 'Resumen semanal', briefBody: 'Un email cuando sale el nuevo resumen. Una vez por semana.',
  postRemind: 'Aviso en días de publicar', postRemindBody: 'Un email los días que publicas, con la publicación que tu plan tiene para ese día.',
  notifSub: 'Solo email. Sin push ni SMS.', checkins: 'Seguimiento del objetivo', checkinsBody: 'Con qué frecuencia y qué día. Se define en Objetivo.', news: 'Novedades',
  saved: 'Se guarda en tu cuenta', savedList: ['Tu memoria', 'Los números de cada exportación (cifras, nunca nombres)', 'Las publicaciones que registras y sus resultados', 'Cuánto usaste el coach (nunca lo que preguntaste)'],
  never: 'Nunca se guarda ni se envía', neverList: ['Los usuarios de tus seguidores', 'El ZIP de tu exportación', 'Tu contraseña de Instagram (nunca la pedimos)'],
  sync: 'Sincronización en la nube', security: 'Contraseña', danger: 'Eliminar cuenta',
  signedOut: 'Inicia sesión para ver tus ajustes. Resultados y Radar funcionan sin cuenta.',
  early: {
    keepTitle: 'Lo que conservas, de por vida',
    keep: ['Todas las funciones Pro: arreglos, crecimiento y personas en Radar', 'Sincronización en la nube entre tus dispositivos', 'Exportaciones e historial sin límite'],
    offersTitle: 'Tus precios de primer miembro',
    offersBody: 'Nos apoyaste antes de que existiera el coach, así que el coach te cuesta menos.',
    monthly: (p) => `Pro AI mensual, ${p} al mes`,
    monthlyBody: '60% de descuento, mientras sigas suscrito.',
    yearly: (p) => `Pro AI anual, ${p} al año`,
    yearlyBody: 'El precio más bajo del coach, mientras sigas suscrito.',
    lifetime: (p) => `De por vida con Pro AI, ${p} una vez`,
    lifetimeBody: '$100 de descuento, hasta que De por vida deje de venderse el 31 de diciembre. El coach de por vida, sin renovaciones.',
    subscribe: 'Suscribirme',
    upgrade: 'Mejorar',
    whyTitle: 'Por qué el coach cuesta aparte',
    why: 'Leer tu exportación y todas las funciones Pro ocurre en tu navegador, así que mantenerlas para siempre no nos cuesta nada. Cada respuesta del coach corre en servidores que pagamos cada mes, así que necesita un plan que lo siga pagando.',
    sheet: (m, y) => `Precio de primer miembro De por vida: ${m} al mes o ${y} al año. Se aplica al pagar.`,
  },
  signOut: 'Cerrar sesión', signOutBody: 'Cierra tu sesión en este navegador.',
};

const PT: YouContent = {
  sections: { profile: 'Perfil', coach: 'Coach', memory: 'Memória', billing: 'Plano e pagamento', notifications: 'Notificações', calendar: 'Calendário e lembretes', privacy: 'Privacidade e dados' },
  email: 'Email', emailBody: 'Você entra com ele. Nunca o compartilhamos.', memberSince: 'Membro desde',
  accounts: 'Contas', accountsBody: 'As exportações deste navegador. O coach lê os números delas.', lastExport: (d) => `última exportação ${d}`, exports: (n) => `${n} ${n === 1 ? 'exportação' : 'exportações'}`, noExport: 'Envie uma exportação para adicionar', add: 'Adicionar', added: 'Adicionada', update: 'Atualizar',
  language: 'Idioma', languageBody: 'Para o app e tudo o que o coach escreve.',
  coachSub: 'O que o coach sabe da sua conta', accountType: 'Tipo de conta', niche: 'Nicho', goal: 'Objetivo', notSet: 'Ainda não definido', types: { personal: 'Pessoal', creator: 'Criador', business: 'Negócio' },
  coachEdit: 'Mude o que quiser na Memória, abaixo. O coach lê a Memória primeiro.', goalRow: 'Meta mensurável', goalBody: 'Alvo, prazo e acompanhamentos.', openGoal: 'Abrir Meta', planRow: 'Como você posta', planBody: 'Frequência, formatos, fotos disponíveis. Perguntado sempre que você faz um plano.', openPlan: 'Abrir Plano',
  plan: 'Plano', free: 'Grátis', lifetime: 'Vitalício', renews: (d) => `Renova em ${d}. Cancele quando quiser.`, until: (d) => `Até ${d}`, noRenew: 'Nada para renovar.', usage: 'Uso do coach', openUsage: 'Ver uso do coach', manage: 'Gerenciar pagamento', opening: 'Abrindo...', billingError: 'Não foi possível abrir o pagamento. Tente de novo.', upgrade: 'Assinar Pro AI', freeBody: 'Resultados e Radar continuam grátis. O Pro AI adiciona o coach, os planos e as revisões.',
  tone: 'Tom', toneBody: 'O padrão ao escrever. Mude em cada post quando quiser.', length: 'Tamanho', days: 'Dias de postagem', daysBody: 'O plano coloca posts nesses dias.', bestTime: 'Melhor horário para postar', bestTimeBody: 'Quando você costuma postar. O coach planeja em volta disso.', anyTime: 'Qualquer hora', savedNote: 'Salvo', saveError: 'Não foi possível salvar. Tente de novo.',
  use: { title: 'Uso do coach neste mês', sub: 'Quanto do mês você já usou. Perguntas curtas usam muito pouco.', resets: (d) => `Renova em ${d}`, noReset: 'Nunca expira', level: { low: 'Ainda sobra bastante neste mês', mid: 'Cerca de metade do mês usada', high: 'A maior parte do mês usada', full: 'O uso do coach deste mês acabou' }, refillReady: (d) => `Recarga pronta, válida até ${d}`, giftLeft: 'Presente de uso do coach: continua aí, nunca expira', rulesTitle: 'Como o uso do coach funciona', rules: ['Todo plano inclui um uso mensal generoso. Ele renova todo mês e não acumula.', 'Uma pergunta curta usa muito menos que uma revisão longa ou um plano.', 'Uma recarga é usada depois do seu uso mensal e dura 12 meses.', 'Se algo falhar, não conta.'], locked: 'O Pro AI inclui uso mensal generoso do coach. Uma pergunta curta usa muito pouco, e ele renova todo mês.' },
  refill: { cta: (p) => `Recarregue um mês inteiro pela metade do preço, ${p}`, note: (m) => `Pagamento único. Usada depois do seu uso mensal, válida por ${m} meses.`, full: (n) => `Você tem ${n} recargas prontas. Pode adicionar outra quando uma acabar.`, done: 'Obrigado. Sua recarga está sendo adicionada.', error: 'Não foi possível abrir o pagamento. Tente de novo.', noPlan: 'Recargas são para os planos Pro AI. Assine o Pro AI para continuar usando seu coach todo mês.', getProAi: 'Assinar Pro AI' },
  upgradeProBody: 'Você mantém seus recursos Pro até a data de fim. O Pro AI adiciona o coach, com uso generoso todo mês.',
  bill: { monthly: 'Mensal', yearly: 'Anual', lifetime: 'Vitalício', lifetimeBase: 'Pro AI incluído (plano base)', earlyLifetime: 'Vitalício (primeiros)', legacy: 'Pro (pagamento único)', generous: 'Uso mensal generoso do coach', includes: ['Uma leitura com IA de cada exportação', 'Memória, planos, revisões e rascunhos', 'Todos os gráficos e ajustes do Radar'], yearlyUp: (p) => `Anual: $${p} por ano, o mesmo uso do coach`, yearlyBody: (s) => `Economiza $${s} por ano.`, switchYearly: 'Mudar', youPay: 'Seu plano', refills: 'Recarga', refillsVal: (p) => `Um mês inteiro pela metade do preço, ${p}, só se você comprar`, reads: 'Leituras da sua exportação', readsVal: 'Incluídas', cancel: 'Cancelar', cancelVal: (d) => (d ? `Quando quiser. Você mantém o Pro AI até ${d}.` : 'Quando quiser, no portal de pagamento.'), cancelBtn: 'Cancelar plano', freeTitle: 'Pro AI', freePrice: (m, y) => `$${m} por mês ou $${y} por ano`, renewsOn: (d) => `Renova em ${d}`, endsOn: (d) => `Termina em ${d}. Não vai renovar.`, keepPlan: 'Manter meu plano', cancelledVal: (d) => (d ? `Cancelado. Você mantém o Pro AI até ${d}.` : 'Cancelado.'), noRenew: 'Nada para renovar', insiderTitle: 'Preço Insider', insiderBody: 'Pro AI mensal com 60% de desconto, para sempre. Aplicado no pagamento.', insiderCta: 'Assinar mensal', giftNote: 'Seu presente de uso do coach está na sua conta. Nunca expira.', legacyBody: (d) => (d ? `Seus recursos Pro continuam até ${d}. O Pro AI adiciona o coach com uso mensal generoso.` : 'O Pro AI adiciona o coach com uso mensal generoso.'), trialNote: 'Você tem um pequeno presente de uso do coach para experimentar. Nunca expira.' },
  mem: { open: 'Abrir a memória completa', empty: 'Nada ainda', more: (n) => `+${n} mais`, never: 'Nunca seus seguidores nem os nomes de usuário deles.', editSub: 'O arquivo que seu coach lê antes de cada resposta. Suas linhas valem mais que as do coach.', guide: 'Como está organizada', guideItems: ['## títulos são seções', '- começa uma nota', 'Apague uma linha para o coach esquecer'], unsaved: 'Alterações não salvas' },
  avatar: { change: 'Trocar avatar', title: 'Escolha seu avatar', body: 'Um animal ou uma foto sua.', upload: 'Enviar uma foto', remove: 'Remover foto', error: 'Não foi possível ler essa imagem. Tente outra.', privacy: 'Sua foto é reduzida aqui e fica neste navegador.', link: 'Trocar avatar' },
  hold: 'Segure para excluir a conta', holdHint: 'Segure por 3 segundos. Solte para parar.', deleting: 'Excluindo...',
  brief: 'Resumo semanal', briefBody: 'Um email quando o novo resumo sai. Uma vez por semana.',
  postRemind: 'Lembrete nos dias de postar', postRemindBody: 'Um email nos dias em que você posta, com o post que o seu plano tem para esse dia.',
  notifSub: 'Só email. Sem push nem SMS.', checkins: 'Acompanhamento da meta', checkinsBody: 'Com que frequência e em que dia. Definido em Meta.', news: 'Novidades',
  saved: 'Salvo na sua conta', savedList: ['Sua memória', 'Os números de cada exportação (contagens, nunca nomes)', 'Os posts que você registra e os resultados', 'Quanto você usou o coach (nunca o que perguntou)'],
  never: 'Nunca salvo, nunca enviado', neverList: ['Os usuários dos seus seguidores', 'O ZIP da sua exportação', 'Sua senha do Instagram (nunca pedimos)'],
  sync: 'Sincronização na nuvem', security: 'Senha', danger: 'Excluir conta',
  signedOut: 'Entre para ver suas configurações. Resultados e Radar funcionam sem conta.',
  early: {
    keepTitle: 'O que você mantém, para sempre',
    keep: ['Todos os recursos Pro: correções, crescimento e pessoas no Radar', 'Sincronização na nuvem entre seus dispositivos', 'Exportações e histórico sem limite'],
    offersTitle: 'Seus preços de primeiro membro',
    offersBody: 'Você nos apoiou antes de o coach existir, então o coach custa menos para você.',
    monthly: (p) => `Pro AI mensal, ${p} por mês`,
    monthlyBody: '60% de desconto, enquanto você continuar assinando.',
    yearly: (p) => `Pro AI anual, ${p} por ano`,
    yearlyBody: 'O menor preço do coach, enquanto você continuar assinando.',
    lifetime: (p) => `Vitalício com Pro AI, ${p} uma vez`,
    lifetimeBody: 'US$ 100 de desconto, até o Vitalício sair de venda em 31 de dezembro. O coach para sempre, sem renovação.',
    subscribe: 'Assinar',
    upgrade: 'Fazer upgrade',
    whyTitle: 'Por que o coach custa à parte',
    why: 'A leitura da sua exportação e todos os recursos Pro rodam no seu navegador, então mantê-los para sempre não nos custa nada. Cada resposta do coach roda em servidores que pagamos todo mês, então ele precisa de um plano que continue pagando por isso.',
    sheet: (m, y) => `Preço de primeiro membro Vitalício: ${m} por mês ou ${y} por ano. Aplicado no checkout.`,
  },
  signOut: 'Sair', signOutBody: 'Encerra sua sessão neste navegador.',
};

export function getYouContent(locale: AppLocale): YouContent {
  return locale === 'es' ? ES : locale === 'pt' ? PT : EN;
}
