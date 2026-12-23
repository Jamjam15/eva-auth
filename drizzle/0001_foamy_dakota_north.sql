CREATE TABLE `token_blacklist` (
	`id` text PRIMARY KEY NOT NULL,
	`token_id` text NOT NULL,
	`expires_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `token_blacklist_token_id_unique` ON `token_blacklist` (`token_id`);