CREATE TABLE `account_links` (
	`site_user_id` text PRIMARY KEY NOT NULL,
	`google_subject` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `account_links_google_subject_unique` ON `account_links` (`google_subject`);--> statement-breakpoint
CREATE TABLE `login_requests` (
	`digest` text PRIMARY KEY NOT NULL,
	`verifier` text NOT NULL,
	`state` text NOT NULL,
	`nonce` text NOT NULL,
	`expires` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `login_expiry` ON `login_requests` (`expires`);--> statement-breakpoint
CREATE TABLE `sessions` (
	`digest` text PRIMARY KEY NOT NULL,
	`subject` text NOT NULL,
	`name` text NOT NULL,
	`expires` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `session_expiry` ON `sessions` (`expires`);