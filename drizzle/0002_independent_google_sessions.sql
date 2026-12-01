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
CREATE INDEX `session_expiry` ON `sessions` (`expires`);--> statement-breakpoint
ALTER TABLE `rooms` ADD `guest` integer DEFAULT 0 NOT NULL;