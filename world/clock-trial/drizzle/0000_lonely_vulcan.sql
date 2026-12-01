CREATE TABLE `fixture_clock` (
	`id` integer PRIMARY KEY NOT NULL,
	`revision` integer NOT NULL,
	`deadline` integer NOT NULL,
	`document` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `fixture_clock_permits` (
	`action` text PRIMARY KEY NOT NULL,
	`permit` text NOT NULL
);
