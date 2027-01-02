export interface AccountContent {
  metaTitle: string;
  metaDescription: string;
  headline: string;
  subhead: string;
  graceWarning: (date: string) => string;
  resubscribe: string;
  planBilling: string;
  free: string;
  pro: string;
  proBadge: string;
  freeBadge: string;
  proUntil: (date: string) => string;
  complimentaryAccess: string;
  proAiBadge: string;
  subscriberLine: (yearly: boolean) => string;
  onFreePlan: string;
  insiderBadge: string;
  insiderSince: (date: string) => string;
  extendPro: string;
  upgradeToPro: string;
  betaBanner: string;
  emailLabel: string;
  memberSinceLabel: string;
  whatsIncluded: string;
  unlockWithPro: string;
  freeSummary: string;
  proFeatures: { title: string; desc: string }[];
  // After the bold monthly price: "a month, or {yearly} a year ...".
  pricingLine: (yearlyPrice: string) => string;
  cloudSync: string;
  security: string;
  securityDesc: string;
  dangerZone: string;
  dangerDesc: string;
  changePassword: {
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
    changePasswordBtn: string;
    updating: string;
    passwordUpdated: string;
    errors: {
      tooShort: string;
      mismatch: string;
      reencryptFailed: string;
      generic: string;
      notAuthenticated: string;
      accountNotFound: string;
      incorrectPassword: string;
      tooManyAttempts: string;
    };
  };
  syncSetup: {
    cloudSyncTitle: string;
    proBadge: string;
    lockedDesc: string;
    upgradeToPro: string;
    onTitle: string;
    onDesc: string;
    enabledOn: (date: string) => string;
    title: string;
    autoLabel: string;
    autoBody: string;
    autoFailed: string;
  };
  deleteAccount: {
    triggerLabel: string;
    dialogTitle: string;
    areYouSure: string;
    permanentWarning: string;
    subCancelWarning: string;
    confirmBtn: string;
    deleting: string;
    cancelBtn: string;
    closeAria: string;
    errorMessage: string;
  };
  marketingConsent: {
    title: string;
    optedInDesc: string;
    optedOutDesc: string;
    toggleOff: string;
    updating: string;
  };
  reminders: {
    title: string;
    // {date} is replaced client-side; functions can't reach a client component.
    onDesc: string;
    offDesc: string;
    turnOn: string;
    turnOff: string;
    updating: string;
  };
}

const EN: AccountContent = {
  metaTitle: 'Account',
  metaDescription: 'Manage your plan, billing, and data.',
  headline: 'Account',
  subhead: 'Manage your plan, billing, and data.',
  graceWarning: (date) =>
    `Your subscription has ended. Your account and cloud snapshots will be deleted on ${date}.`,
  resubscribe: 'Re-subscribe to keep your data.',
  planBilling: 'Plan & billing',
  free: 'Free',
  pro: 'Pro',
  proBadge: 'PRO',
  freeBadge: 'FREE',
  proUntil: (date) => `Pro until ${date}`,
  complimentaryAccess: 'Complimentary access. Thanks for being here early.',
  proAiBadge: 'PRO AI',
  subscriberLine: (y) => (y ? 'Pro AI, billed yearly' : 'Pro AI, billed monthly'),
  onFreePlan: 'You are on the free plan.',
  insiderBadge: 'INSIDER',
  insiderSince: (date) => `Insider since ${date}. Lifetime access, nothing to renew.`,
  extendPro: 'Extend Pro',
  upgradeToPro: 'Get Pro AI',
  betaBanner: 'Free during beta. You have full Pro access at no cost until we launch paid plans. No billing yet.',
  emailLabel: 'Email',
  memberSinceLabel: 'Member since',
  whatsIncluded: "What's included",
  unlockWithPro: 'Unlock with Pro AI',
  freeSummary:
    "You're on Free: one snapshot, the full non-followers list, and one CSV export. Pro turns that one-off check into an ongoing picture of your account.",
  proFeatures: [
    { title: 'Unlimited history', desc: 'Keep every export and watch your account evolve over time.' },
    { title: 'Compare snapshots', desc: 'See exactly who unfollowed you between any two exports.' },
    { title: 'Encrypted cloud sync', desc: 'Your snapshots backed up and on every device, end-to-end encrypted.' },
    { title: 'Full Radar', desc: 'Health score, growth charts, follow-age, and audience breakdown.' },
    { title: 'Triage that carries over', desc: 'Never re-triage the same accounts after a new export.' },
    { title: 'Old one-way follows', desc: 'The accounts you have followed for years that never followed you back.' },
    { title: 'Unlimited CSV export', desc: 'Pull any list, as often as you like.' },
    { title: 'Reminder emails', desc: 'A nudge every 2 weeks when a new export will show who left.' },
  ],
  pricingLine: (yearlyPrice) =>
    `a month, or $${yearlyPrice} a year · renews automatically, cancel any time`,
  cloudSync: 'Cloud sync',
  security: 'Security',
  securityDesc: 'Change your password. Any cloud snapshots are re-encrypted under the new password automatically.',
  dangerZone: 'Danger zone',
  dangerDesc:
    'Deleting your account removes all your data permanently, including cloud snapshots. If you have an active Pro AI subscription, it is cancelled immediately so you are not charged again. This cannot be undone.',
  changePassword: {
    currentPassword: 'Current password',
    newPassword: 'New password',
    confirmNewPassword: 'Confirm new password',
    changePasswordBtn: 'Change password',
    updating: 'Updating...',
    passwordUpdated: 'Password updated.',
    errors: {
      tooShort: 'New password must be at least 8 characters.',
      mismatch: 'New passwords do not match.',
      reencryptFailed: 'Could not re-encrypt your cloud snapshots. Check your current password.',
      generic: 'Something went wrong. Please try again.',
      notAuthenticated: 'Not authenticated.',
      accountNotFound: 'Account not found.',
      incorrectPassword: 'Your current password is incorrect.',
      tooManyAttempts: 'Too many attempts. Wait a few minutes and try again.',
    },
  },
  syncSetup: {
    title: 'Cloud sync',
    autoLabel: 'Keep my devices in sync',
    autoBody: 'Exports, marks and stars move between your phone and laptop by themselves, encrypted in your browser first. Turning this off keeps the copies already saved.',
    autoFailed: 'That didn’t save. Try again.',
    cloudSyncTitle: 'Cloud sync',
    proBadge: 'PRO',
    lockedDesc:
      'Back up your snapshots, encrypted with a key derived from your password, and pick up your history on any device. Included with Pro.',
    upgradeToPro: 'Get Pro AI',
    onTitle: 'Cloud sync is on',
    onDesc:
      'Your snapshots are encrypted in your browser with a key derived from your account password before they are stored. We never see your unencrypted data. Nothing to set up or remember.',
    enabledOn: (date) => ` Enabled ${date}.`,
  },
  deleteAccount: {
    triggerLabel: 'Delete account and all data',
    dialogTitle: 'Delete account',
    areYouSure: 'Are you sure?',
    permanentWarning: 'This permanently deletes your account and all data, including cloud snapshots. This cannot be undone.',
    subCancelWarning:
      'If you have an active Pro AI subscription, it will be cancelled immediately as part of this, so you will not be charged again.',
    confirmBtn: 'Yes, delete everything',
    deleting: 'Deleting…',
    cancelBtn: 'Cancel',
    closeAria: 'Close',
    errorMessage:
      'Something went wrong and your account was not deleted. If you have an active subscription, this can happen if Stripe could not be reached, please try again, or contact support before retrying.',
  },
  marketingConsent: {
    title: 'Product updates',
    optedInDesc: "You're opted in to hear about future products from Alcatraz Studio. Unsubscribe any time, right here.",
    optedOutDesc: "You're not opted in to future product updates.",
    toggleOff: 'Turn off',
    updating: 'Updating…',
  },
  reminders: {
    title: 'Reminder emails',
    onDesc: 'On. Next reminder to check who unfollowed you: {date}. Then every few weeks while you use them.',
    offDesc: 'Off. Turn on to get an email every 2 weeks when a new export is worth it.',
    turnOn: 'Turn on',
    turnOff: 'Turn off',
    updating: 'Updating…',
  },
};

const ES: AccountContent = {
  metaTitle: 'Cuenta',
  metaDescription: 'Gestiona tu plan, facturación y datos.',
  headline: 'Cuenta',
  subhead: 'Gestiona tu plan, facturación y datos.',
  graceWarning: (date) =>
    `Tu suscripción ha terminado. Tu cuenta y tus snapshots en la nube se eliminarán el ${date}.`,
  resubscribe: 'Vuelve a suscribirte para conservar tus datos.',
  planBilling: 'Plan y facturación',
  free: 'Gratis',
  pro: 'Pro',
  proBadge: 'PRO',
  freeBadge: 'GRATIS',
  proUntil: (date) => `Pro hasta el ${date}`,
  complimentaryAccess: 'Acceso de cortesía. Gracias por estar aquí desde el principio.',
  proAiBadge: 'PRO AI',
  subscriberLine: (y) => (y ? 'Pro AI, cobro anual' : 'Pro AI, cobro mensual'),
  insiderBadge: 'INSIDER',
  insiderSince: (date) => `Insider desde ${date}. Acceso de por vida, nada que renovar.`,
  onFreePlan: 'Estás en el plan gratuito.',
  extendPro: 'Extender Pro',
  upgradeToPro: 'Obtener Pro AI',
  betaBanner: 'Gratis durante la beta. Tienes acceso completo a Pro sin coste hasta que lancemos los planes de pago. Sin facturación por ahora.',
  emailLabel: 'Correo',
  memberSinceLabel: 'Miembro desde',
  whatsIncluded: 'Qué incluye',
  unlockWithPro: 'Desbloquea con Pro AI',
  freeSummary:
    'Estás en el plan Gratis: un snapshot, la lista completa de no seguidores y una exportación CSV. Pro convierte esa comprobación puntual en una visión continua de tu cuenta.',
  proFeatures: [
    { title: 'Historial ilimitado', desc: 'Guarda cada exportación y observa cómo evoluciona tu cuenta con el tiempo.' },
    { title: 'Comparar snapshots', desc: 'Ve exactamente quién te dejó de seguir entre dos exportaciones cualesquiera.' },
    { title: 'Sincronización cifrada en la nube', desc: 'Tus snapshots respaldados y disponibles en todos tus dispositivos, con cifrado de extremo a extremo.' },
    { title: 'Radar completo', desc: 'Puntuación de salud, gráficos de crecimiento, antigüedad de seguimiento y desglose de audiencia.' },
    { title: 'Triaje que se conserva', desc: 'No vuelvas a clasificar las mismas cuentas después de una nueva exportación.' },
    { title: 'Follows antiguos sin respuesta', desc: 'Las cuentas que sigues desde hace años y nunca te siguieron.' },
    { title: 'Exportación CSV ilimitada', desc: 'Descarga cualquier lista, tantas veces como quieras.' },
    { title: 'Emails de recordatorio', desc: 'Un aviso cada 2 semanas cuando una nueva exportación mostrará quién se fue.' },
  ],
  pricingLine: (yearlyPrice) =>
    `al mes, o $${yearlyPrice} al año · se renueva automáticamente, cancela cuando quieras`,
  cloudSync: 'Sincronización en la nube',
  security: 'Seguridad',
  securityDesc: 'Cambia tu contraseña. Cualquier snapshot en la nube se recifra automáticamente con la nueva contraseña.',
  dangerZone: 'Zona de peligro',
  dangerDesc:
    'Eliminar tu cuenta borra todos tus datos de forma permanente, incluidos los snapshots en la nube. Si tienes una suscripción Pro AI activa, se cancela de inmediato para que no se te vuelva a cobrar. Esta acción no se puede deshacer.',
  changePassword: {
    currentPassword: 'Contraseña actual',
    newPassword: 'Nueva contraseña',
    confirmNewPassword: 'Confirmar nueva contraseña',
    changePasswordBtn: 'Cambiar contraseña',
    updating: 'Actualizando...',
    passwordUpdated: 'Contraseña actualizada.',
    errors: {
      tooShort: 'La nueva contraseña debe tener al menos 8 caracteres.',
      mismatch: 'Las contraseñas nuevas no coinciden.',
      reencryptFailed: 'No se pudieron recifrar tus snapshots en la nube. Comprueba tu contraseña actual.',
      generic: 'Algo salió mal. Inténtalo de nuevo.',
      notAuthenticated: 'No has iniciado sesión.',
      accountNotFound: 'Cuenta no encontrada.',
      incorrectPassword: 'Tu contraseña actual es incorrecta.',
      tooManyAttempts: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
    },
  },
  syncSetup: {
    title: 'Sincronización en la nube',
    autoLabel: 'Mantener mis dispositivos sincronizados',
    autoBody: 'Las exportaciones, marcas y estrellas pasan solas entre tu teléfono y tu ordenador, cifradas antes en tu navegador. Si lo desactivas, las copias ya guardadas se conservan.',
    autoFailed: 'No se guardó. Inténtalo de nuevo.',
    cloudSyncTitle: 'Sincronización en la nube',
    proBadge: 'PRO',
    lockedDesc:
      'Respalda tus snapshots, cifrados con una clave derivada de tu contraseña, y continúa tu historial en cualquier dispositivo. Incluido con Pro.',
    upgradeToPro: 'Obtener Pro AI',
    onTitle: 'La sincronización en la nube está activa',
    onDesc:
      'Tus snapshots se cifran en tu navegador con una clave derivada de la contraseña de tu cuenta antes de guardarse. Nunca vemos tus datos sin cifrar. No hay nada que configurar ni recordar.',
    enabledOn: (date) => ` Activado el ${date}.`,
  },
  deleteAccount: {
    triggerLabel: 'Eliminar cuenta y todos los datos',
    dialogTitle: 'Eliminar cuenta',
    areYouSure: '¿Estás seguro?',
    permanentWarning: 'Esto elimina tu cuenta y todos tus datos de forma permanente, incluidos los snapshots en la nube. Esta acción no se puede deshacer.',
    subCancelWarning:
      'Si tienes una suscripción Pro AI activa, se cancelará de inmediato como parte de este proceso. No se te volverá a cobrar.',
    confirmBtn: 'Sí, eliminar todo',
    deleting: 'Eliminando…',
    cancelBtn: 'Cancelar',
    closeAria: 'Cerrar',
    errorMessage:
      'Algo salió mal y tu cuenta no se eliminó. Si tienes una suscripción activa, esto puede ocurrir si no se pudo contactar con Stripe. Inténtalo de nuevo o contacta con soporte antes de reintentar.',
  },
  marketingConsent: {
    title: 'Novedades de producto',
    optedInDesc: 'Aceptaste recibir novedades sobre futuros productos de Alcatraz Studio. Puedes darte de baja cuando quieras, aquí mismo.',
    optedOutDesc: 'No estás suscrito a novedades de futuros productos.',
    toggleOff: 'Desactivar',
    updating: 'Actualizando…',
  },
  reminders: {
    title: 'Emails de recordatorio',
    onDesc: 'Activados. Próximo recordatorio para ver quién te dejó de seguir: {date}. Luego cada pocas semanas mientras los uses.',
    offDesc: 'Desactivados. Actívalos para recibir un email cada 2 semanas cuando valga la pena una nueva exportación.',
    turnOn: 'Activar',
    turnOff: 'Desactivar',
    updating: 'Actualizando…',
  },
};

const PT: AccountContent = {
  metaTitle: 'Conta',
  metaDescription: 'Gerencie seu plano, cobrança e dados.',
  headline: 'Conta',
  subhead: 'Gerencie seu plano, cobrança e dados.',
  graceWarning: (date) =>
    `Sua assinatura terminou. Sua conta e seus snapshots na nuvem serão excluídos em ${date}.`,
  resubscribe: 'Assine novamente para manter seus dados.',
  planBilling: 'Plano e cobrança',
  free: 'Grátis',
  pro: 'Pro',
  proBadge: 'PRO',
  freeBadge: 'GRÁTIS',
  proUntil: (date) => `Pro até ${date}`,
  complimentaryAccess: 'Acesso de cortesia. Obrigado por estar aqui desde o início.',
  proAiBadge: 'PRO AI',
  subscriberLine: (y) => (y ? 'Pro AI, cobrança anual' : 'Pro AI, cobrança mensal'),
  onFreePlan: 'Você está no plano gratuito.',
  insiderBadge: 'INSIDER',
  insiderSince: (date) => `Insider desde ${date}. Acesso vitalício, nada para renovar.`,
  extendPro: 'Estender Pro',
  upgradeToPro: 'Assinar o Pro AI',
  betaBanner: 'Grátis durante a beta. Você tem acesso completo ao Pro sem custo até lançarmos os planos pagos. Sem cobrança por enquanto.',
  emailLabel: 'E-mail',
  memberSinceLabel: 'Membro desde',
  whatsIncluded: 'O que está incluído',
  unlockWithPro: 'Desbloqueie com o Pro AI',
  freeSummary:
    'Você está no plano Grátis: um snapshot, a lista completa de não seguidores e uma exportação CSV. O Pro transforma essa checagem pontual em uma visão contínua da sua conta.',
  proFeatures: [
    { title: 'Histórico ilimitado', desc: 'Guarde cada exportação e acompanhe a evolução da sua conta ao longo do tempo.' },
    { title: 'Comparar snapshots', desc: 'Veja exatamente quem deixou de te seguir entre duas exportações quaisquer.' },
    { title: 'Sincronização em nuvem criptografada', desc: 'Seus snapshots com backup e disponíveis em todos os dispositivos, com criptografia de ponta a ponta.' },
    { title: 'Radar completo', desc: 'Pontuação de saúde, gráficos de crescimento, tempo de seguimento e detalhamento da audiência.' },
    { title: 'Triagem que continua', desc: 'Nunca mais re-triagem as mesmas contas após uma nova exportação.' },
    { title: 'Follows antigos sem retorno', desc: 'As contas que você segue há anos e que nunca te seguiram.' },
    { title: 'Exportação CSV ilimitada', desc: 'Baixe qualquer lista, quantas vezes quiser.' },
    { title: 'Emails de lembrete', desc: 'Um aviso a cada 2 semanas quando uma nova exportação vai mostrar quem saiu.' },
  ],
  pricingLine: (yearlyPrice) =>
    `por mês, ou $${yearlyPrice} por ano · renova automaticamente, cancele quando quiser`,
  cloudSync: 'Sincronização em nuvem',
  security: 'Segurança',
  securityDesc: 'Altere sua senha. Todos os snapshots na nuvem são recriptografados automaticamente com a nova senha.',
  dangerZone: 'Zona de risco',
  dangerDesc:
    'Excluir sua conta remove todos os seus dados permanentemente, incluindo os snapshots na nuvem. Se você tiver uma assinatura Pro AI ativa, ela é cancelada imediatamente para que você não seja cobrado novamente. Isso não pode ser desfeito.',
  changePassword: {
    currentPassword: 'Senha atual',
    newPassword: 'Nova senha',
    confirmNewPassword: 'Confirmar nova senha',
    changePasswordBtn: 'Alterar senha',
    updating: 'Atualizando...',
    passwordUpdated: 'Senha atualizada.',
    errors: {
      tooShort: 'A nova senha deve ter pelo menos 8 caracteres.',
      mismatch: 'As novas senhas não coincidem.',
      reencryptFailed: 'Não foi possível recriptografar seus snapshots na nuvem. Verifique sua senha atual.',
      generic: 'Algo deu errado. Tente novamente.',
      notAuthenticated: 'Não autenticado.',
      accountNotFound: 'Conta não encontrada.',
      incorrectPassword: 'Sua senha atual está incorreta.',
      tooManyAttempts: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
    },
  },
  syncSetup: {
    title: 'Sincronização em nuvem',
    autoLabel: 'Manter meus aparelhos sincronizados',
    autoBody: 'Exportações, marcações e estrelas passam sozinhas entre o celular e o computador, criptografadas antes no seu navegador. Se você desligar, as cópias já salvas continuam.',
    autoFailed: 'Não salvou. Tente de novo.',
    cloudSyncTitle: 'Sincronização em nuvem',
    proBadge: 'PRO',
    lockedDesc:
      'Faça backup dos seus snapshots, criptografados com uma chave derivada da sua senha, e continue seu histórico em qualquer dispositivo. Incluído no Pro.',
    upgradeToPro: 'Assinar o Pro AI',
    onTitle: 'A sincronização em nuvem está ativa',
    onDesc:
      'Seus snapshots são criptografados no seu navegador com uma chave derivada da senha da sua conta antes de serem armazenados. Nunca vemos seus dados sem criptografia. Nada para configurar ou lembrar.',
    enabledOn: (date) => ` Ativado em ${date}.`,
  },
  deleteAccount: {
    triggerLabel: 'Excluir conta e todos os dados',
    dialogTitle: 'Excluir conta',
    areYouSure: 'Tem certeza?',
    permanentWarning: 'Isso exclui permanentemente sua conta e todos os dados, incluindo os snapshots na nuvem. Isso não pode ser desfeito.',
    subCancelWarning:
      'Se você tiver uma assinatura Pro AI ativa, ela será cancelada imediatamente como parte deste processo. Você não será cobrado novamente.',
    confirmBtn: 'Sim, excluir tudo',
    deleting: 'Excluindo…',
    cancelBtn: 'Cancelar',
    closeAria: 'Fechar',
    errorMessage:
      'Algo deu errado e sua conta não foi excluída. Se você tem uma assinatura ativa, isso pode acontecer se não foi possível contatar o Stripe. Tente novamente ou entre em contato com o suporte antes de tentar de novo.',
  },
  marketingConsent: {
    title: 'Novidades de produto',
    optedInDesc: 'Você optou por receber novidades sobre futuros produtos da Alcatraz Studio. Cancele quando quiser, aqui mesmo.',
    optedOutDesc: 'Você não está inscrito para novidades de futuros produtos.',
    toggleOff: 'Desativar',
    updating: 'Atualizando…',
  },
  reminders: {
    title: 'Emails de lembrete',
    onDesc: 'Ativados. Próximo lembrete para ver quem deixou de te seguir: {date}. Depois a cada poucas semanas enquanto você usar.',
    offDesc: 'Desativados. Ative para receber um email a cada 2 semanas quando valer a pena uma nova exportação.',
    turnOn: 'Ativar',
    turnOff: 'Desativar',
    updating: 'Atualizando…',
  },
};

export function getAccountContent(locale: string): AccountContent {
  if (locale === 'es') return ES;
  if (locale === 'pt') return PT;
  return EN;
}
