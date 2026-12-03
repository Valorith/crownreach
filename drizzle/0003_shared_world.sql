CREATE TABLE `crw_charters` (
	`digest` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`seat` integer NOT NULL,
	`checkpoint` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `crw_charters_seat_unique` ON `crw_charters` (`seat`);--> statement-breakpoint
CREATE TABLE `crw_login_requests` (
	`digest` text PRIMARY KEY NOT NULL,
	`verifier` text NOT NULL,
	`state` text NOT NULL,
	`nonce` text NOT NULL,
	`expires` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `crw_login_expiry` ON `crw_login_requests` (`expires`);--> statement-breakpoint
CREATE TABLE `crw_sea` (
	`id` integer PRIMARY KEY NOT NULL,
	`revision` integer NOT NULL,
	`state` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `crw_sessions` (
	`digest` text PRIMARY KEY NOT NULL,
	`subject` text NOT NULL,
	`name` text NOT NULL,
	`expires` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `crw_session_expiry` ON `crw_sessions` (`expires`);--> statement-breakpoint
CREATE TABLE `crw_tides` (
	`tide` integer PRIMARY KEY NOT NULL,
	`record` text NOT NULL
);
