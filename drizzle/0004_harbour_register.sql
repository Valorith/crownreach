CREATE TABLE `crownreach_harbour_mesh` (
	`digest` text PRIMARY KEY NOT NULL,
	`mesh` blob NOT NULL,
	CONSTRAINT "mesh_digest_size" CHECK(length("crownreach_harbour_mesh"."digest") = 64),
	CONSTRAINT "mesh_byte_size" CHECK(length("crownreach_harbour_mesh"."mesh") BETWEEN 32 AND 393216)
);
--> statement-breakpoint
CREATE TABLE `crownreach_harbour_register` (
	`singleton` integer PRIMARY KEY NOT NULL,
	`revision` integer NOT NULL,
	`document` text NOT NULL,
	CONSTRAINT "register_singleton" CHECK("crownreach_harbour_register"."singleton" = 1),
	CONSTRAINT "register_revision" CHECK("crownreach_harbour_register"."revision" > 0),
	CONSTRAINT "register_document_size" CHECK(length("crownreach_harbour_register"."document") <= 360000)
);
