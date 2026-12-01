CREATE TABLE `account_links` (
	`site_user_id` text PRIMARY KEY NOT NULL,
	`google_subject` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `account_links_google_subject_unique` ON `account_links` (`google_subject`);--> statement-breakpoint
CREATE TABLE `rooms` (
	`code` text PRIMARY KEY NOT NULL,
	`revision` integer NOT NULL,
	`expires` integer NOT NULL,
	`snapshot` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `rooms_expiry` ON `rooms` (`expires`);