-- CreateTable
CREATE TABLE "users" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "passwordHash" TEXT NOT NULL,

    CONSTRAINT "users_single_admin" CHECK ("id" = 1),
    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);
