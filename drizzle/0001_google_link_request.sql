CREATE TABLE `link_requests` (
	`site_user_id` text PRIMARY KEY NOT NULL,
	`browser_key` text NOT NULL,
	`verifier` text NOT NULL,
	`state` text NOT NULL,
	`nonce` text NOT NULL,
	`expires` integer NOT NULL
);
