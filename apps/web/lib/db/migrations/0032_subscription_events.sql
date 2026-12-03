-- Pro AI cancellations and payment changes, with a snapshot of how the member
-- used the product (counts, dates and their own setup answers; never anything
-- from an Instagram export). Deleted with the account.
CREATE TABLE IF NOT EXISTS "subscription_events" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "kind" text NOT NULL,
  "interval" text,
  "reason" text,
  "comment" text,
  "days_subscribed" integer,
  "ai_actions" integer NOT NULL DEFAULT 0,
  "ai_cost_usd" double precision NOT NULL DEFAULT 0,
  "details" text,
  "created_at" timestamp DEFAULT now() NOT NULL
);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "subscription_events_created_idx" ON "subscription_events" ("created_at");
