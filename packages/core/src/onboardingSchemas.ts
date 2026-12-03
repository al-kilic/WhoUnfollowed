import { z } from 'zod';

// Studio's first-run setup (2026-12): who the account is, the export
// reminder rhythm, and where to start. Only fixed choices plus an optional
// first name; nothing from the Instagram export.
export const onboardingKinds = ['personal', 'creator', 'business', 'brand'] as const;
export const onboardingNiches = ['photo', 'fitness', 'food', 'fashion', 'travel', 'art', 'other'] as const;
export const onboardingSizes = ['under1k', '1k', '10k', '100k'] as const;
export const onboardingGoals = ['left', 'grow', 'cleanup', 'plan'] as const;
// How often the "time for a fresh export" email goes out.
export const onboardingFreqs = ['week', '2weeks', 'month', 'off'] as const;

export const onboardingSchema = z.object({
  name: z.string().max(80).transform((v) => v.replace(/\s+/g, ' ').trim()).pipe(z.string().max(40)).default(''),
  kind: z.enum(onboardingKinds),
  niche: z.enum(onboardingNiches),
  size: z.enum(onboardingSizes),
  goal: z.enum(onboardingGoals),
  hasExport: z.enum(['yes', 'no']),
  // "Remind me tomorrow to add it": one email, only when hasExport is 'no'.
  remindTomorrow: z.boolean().default(false),
  freq: z.enum(onboardingFreqs),
  // 0 = Monday ... 6 = Sunday.
  weekday: z.number().int().min(0).max(6),
  locale: z.enum(['en', 'es', 'pt']),
});
export type OnboardingInput = z.infer<typeof onboardingSchema>;
export type OnboardingFreq = (typeof onboardingFreqs)[number];

// "Skip for now": nothing is saved except that setup was skipped.
export const onboardingSkipSchema = z.object({ skip: z.literal(true), locale: z.enum(['en', 'es', 'pt']) });

// Offboarding (2026-12): why a member is leaving, picked in Studio before
// Stripe's cancel page or before deleting the account. Stripe's own reason
// codes, so both sources line up. Both fields optional: leaving never waits
// on an answer.
export const leaveReasons = ['unused', 'too_expensive', 'missing_features', 'too_complex', 'low_quality', 'switched_service', 'other'] as const;
export const leaveReasonSchema = z.object({
  reason: z.enum(leaveReasons).nullable().default(null),
  note: z.string().max(1000).transform((v) => v.trim()).default(''),
  locale: z.enum(['en', 'es', 'pt']).default('en'),
});
export type LeaveReason = (typeof leaveReasons)[number];
export type LeaveReasonInput = z.infer<typeof leaveReasonSchema>;
