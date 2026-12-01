CREATE TABLE `preview_charters` (
	`digest` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`seat` integer,
	`checkpoint` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `preview_charters_seat_unique` ON `preview_charters` (`seat`);--> statement-breakpoint
CREATE TABLE `preview_sea` (
	`id` integer PRIMARY KEY NOT NULL,
	`revision` integer NOT NULL,
	`state` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `preview_tides` (
	`tide` integer PRIMARY KEY NOT NULL,
	`record` text NOT NULL
);
