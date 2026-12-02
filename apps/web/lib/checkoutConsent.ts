import type Stripe from 'stripe';
import type { AppLocale } from '@/i18n/routing';
import { localizedPathname } from '@/i18n/localizedPathname';

// Every paid checkout asks the buyer, before paying, to accept the Terms and
// to ask for the service to start right away (EU CRD art 7(3)/8(8), UK CCR
// reg 36: an express request to start). For a digital service this does NOT
// end the 14-day right: a buyer who withdraws pays a proportionate amount
// (CRD art 14(3)), and Brazil's 7-day right (CDC art 49) can't be waived, so
// the text says so honestly. Pro AI also carries the auto-renewal disclosure
// (California ARL). See .claude/reference/legal-launch-notes.md. Stripe shows a required checkbox
// (consent_collection.terms_of_service) with this text next to it, and records
// `consent.terms_of_service: 'accepted'` on the session (dispute evidence).
// Needs a Terms of Service URL in Stripe > Settings > Business > Public
// details, or Stripe rejects the session.

export type ConsentProduct = 'pro_ai' | 'topup' | 'lifetime';

type Links = { terms: string; refund: string };

const TEXT: Record<AppLocale, Record<ConsentProduct, (l: Links) => string>> = {
  // Kept short (Dec 2026): it sits above the Pay button, and most buyers read
  // it on a phone. Every legal point above stays in each line.
  en: {
    pro_ai: (l) => `I agree to the [Terms](${l.terms}) and ask for Pro AI to start right away. Pro AI is in beta. It renews automatically each month or year at the price shown until I cancel, any time in my account. Payments are final except for billing errors and legal cancel rights, such as 14 days in the EU and UK, where I pay only for what I used ([Refund Policy](${l.refund})).`,
    topup: (l) => `I agree to the [Terms](${l.terms}) and ask for this refill to be added right away. One-time payment. Payments are final except for billing errors and legal cancel rights, such as 14 days in the EU and UK, where I pay only for what I used ([Refund Policy](${l.refund})).`,
    lifetime: (l) => `I agree to the [Terms](${l.terms}) and ask for Lifetime to start right away. One-time payment. Payments are final except for billing errors and legal cancel rights, such as 14 days in the EU and UK, where I pay only for what I used ([Refund Policy](${l.refund})).`,
  },
  es: {
    pro_ai: (l) => `Acepto los [Términos](${l.terms}) y pido que Pro AI empiece de inmediato. Pro AI está en beta. Se renueva automáticamente cada mes o año al precio indicado hasta que lo cancele, cuando quiera desde mi cuenta. Los pagos son definitivos salvo errores de cobro y derechos legales de cancelación, como 14 días en la UE y el Reino Unido, donde solo pago lo que usé ([Política de reembolsos](${l.refund})).`,
    topup: (l) => `Acepto los [Términos](${l.terms}) y pido que esta recarga se añada de inmediato. Pago único. Los pagos son definitivos salvo errores de cobro y derechos legales de cancelación, como 14 días en la UE y el Reino Unido, donde solo pago lo que usé ([Política de reembolsos](${l.refund})).`,
    lifetime: (l) => `Acepto los [Términos](${l.terms}) y pido que Lifetime empiece de inmediato. Pago único. Los pagos son definitivos salvo errores de cobro y derechos legales de cancelación, como 14 días en la UE y el Reino Unido, donde solo pago lo que usé ([Política de reembolsos](${l.refund})).`,
  },
  pt: {
    pro_ai: (l) => `Aceito os [Termos](${l.terms}) e peço que o Pro AI comece agora. O Pro AI está em beta. Ele renova automaticamente a cada mês ou ano pelo preço mostrado até eu cancelar, quando quiser na minha conta. Os pagamentos são definitivos, exceto erros de cobrança e direitos legais de cancelamento, como 7 dias no Brasil ([Política de reembolso](${l.refund})).`,
    topup: (l) => `Aceito os [Termos](${l.terms}) e peço que esta recarga seja adicionada agora. Pagamento único. Os pagamentos são definitivos, exceto erros de cobrança e direitos legais de cancelamento, como 7 dias no Brasil ([Política de reembolso](${l.refund})).`,
    lifetime: (l) => `Aceito os [Termos](${l.terms}) e peço que o Lifetime comece agora. Pagamento único. Os pagamentos são definitivos, exceto erros de cobrança e direitos legais de cancelamento, como 7 dias no Brasil ([Política de reembolso](${l.refund})).`,
  },
};

export function consentMessage(product: ConsentProduct, locale: AppLocale, appUrl: string): string {
  return TEXT[locale][product]({
    terms: `${appUrl}${localizedPathname('/terms', locale)}`,
    refund: `${appUrl}${localizedPathname('/refund', locale)}`,
  });
}

export function checkoutConsent(product: ConsentProduct, locale: AppLocale, appUrl: string): Pick<Stripe.Checkout.SessionCreateParams, 'consent_collection' | 'custom_text'> {
  return {
    consent_collection: { terms_of_service: 'required' },
    custom_text: { terms_of_service_acceptance: { message: consentMessage(product, locale, appUrl) } },
  };
}
