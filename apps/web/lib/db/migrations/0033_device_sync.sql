-- Keep devices in sync: a stable key per export, delete markers, one encrypted
-- marks blob per member, and an opt-in switch.
ALTER TABLE "cloud_snapshots" ADD COLUMN "export_key" text;--> statement-breakpoint
ALTER TABLE "cloud_snapshots" ADD COLUMN "updated_at" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "cloud_snapshots" ADD COLUMN "deleted_at" timestamp;--> statement-breakpoint
ALTER TABLE "cloud_snapshots" ADD COLUMN "pending_blob" bytea;--> statement-breakpoint
ALTER TABLE "cloud_snapshots" ADD COLUMN "pending_iv" bytea;--> statement-breakpoint
CREATE UNIQUE INDEX "cloud_snapshots_user_export_key" ON "cloud_snapshots" USING btree ("user_id","export_key");--> statement-breakpoint
CREATE TABLE "cloud_marks" (
	"user_id" uuid PRIMARY KEY NOT NULL REFERENCES "users"("id") ON DELETE cascade,
	"encrypted_blob" bytea NOT NULL,
	"iv" bytea NOT NULL,
	"revision" integer DEFAULT 1 NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);--> statement-breakpoint
ALTER TABLE "sync_settings" ADD COLUMN "auto_sync" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "sync_settings" ADD COLUMN "key_version" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
-- Members who already synced an export by hand get it switched on.
UPDATE "sync_settings" SET "auto_sync" = true WHERE "user_id" IN (SELECT "user_id" FROM "cloud_snapshots");--> statement-breakpoint
-- Export dates were stored from seconds as if they were milliseconds (1970).
UPDATE "cloud_snapshots" SET "exported_at" = (to_timestamp(extract(epoch from "exported_at") * 1000) AT TIME ZONE 'UTC') WHERE "exported_at" < '1971-01-01';
