-- Studio first-run setup (2026-12): the answers (fixed choices only), when it
-- was finished or skipped, the one "add your full export" nudge, and the
-- welcome email marker.
ALTER TABLE "profiles" ADD COLUMN IF NOT EXISTS "onboarding" text;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN IF NOT EXISTS "onboarded_at" timestamp;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN IF NOT EXISTS "onboarding_skipped_at" timestamp;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN IF NOT EXISTS "export_nudge_at" timestamp;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN IF NOT EXISTS "welcome_email_sent_at" timestamp;--> statement-breakpoint
-- Export reminders on a rhythm the member picked: every 7, 14 or 30 days on a
-- weekday (0 = Monday). Null keeps the default 14, 30, then monthly series.
ALTER TABLE "email_subscribers" ADD COLUMN IF NOT EXISTS "reminder_every_days" integer;--> statement-breakpoint
ALTER TABLE "email_subscribers" ADD COLUMN IF NOT EXISTS "reminder_weekday" integer;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "profiles_export_nudge_at_idx" ON "profiles" ("export_nudge_at") WHERE "export_nudge_at" IS NOT NULL;
