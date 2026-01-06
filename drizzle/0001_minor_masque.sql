CREATE TABLE `conversations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`student_id` varchar(128) NOT NULL,
	`student_name` text NOT NULL,
	`student_email` varchar(320),
	`last_message_at` timestamp NOT NULL DEFAULT (now()),
	`unread_count` int NOT NULL DEFAULT 0,
	`status` enum('active','resolved','archived') NOT NULL DEFAULT 'active',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `conversations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`conversation_id` int NOT NULL,
	`sender_id` varchar(128) NOT NULL,
	`sender_type` enum('student','admin') NOT NULL,
	`sender_name` text NOT NULL,
	`content` text NOT NULL,
	`is_read` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);
