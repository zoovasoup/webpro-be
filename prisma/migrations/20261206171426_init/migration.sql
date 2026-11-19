-- Case-insensitive uniqueness without losing display capitalization.
CREATE EXTENSION IF NOT EXISTS citext;

-- CreateTable
CREATE TABLE "Writeup" (
    "id" SERIAL NOT NULL,
    "title" CITEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "difficulty" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "status" TEXT NOT NULL,
    "notes" TEXT NOT NULL DEFAULT '',

    CONSTRAINT "Writeup_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Writeup_platform_title_key" ON "Writeup"("platform", "title");

-- Carry the four assignment examples forward once, not on each server start.
INSERT INTO "Writeup" ("title", "platform", "difficulty", "date", "status", "notes") VALUES
('BoardLight', 'HTB', 'Easy', '2026-11-18', 'Solved', 'Linux enumeration, a CMS takeover, and a root path through the monitoring stack.'),
('Papercut', 'HTB', 'Easy', '2026-11-25', 'Solved', 'Web exploit chain, a user pivot, and SSH key reuse.'),
('Web Recon 101', 'FlagYard', 'Medium', '2026-12-01', 'In Progress', 'Directory fuzzing, header analysis, and a stubborn login form.'),
('Sau', 'HTB', 'Easy', '2026-12-03', 'Solved', 'SSRF into an internal request basket, then a systemd path to root.');
