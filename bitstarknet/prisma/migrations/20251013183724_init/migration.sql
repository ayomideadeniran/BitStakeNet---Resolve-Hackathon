-- CreateEnum
CREATE TYPE "public"."UserRole" AS ENUM ('USER', 'ADMIN', 'MODERATOR');

-- CreateTable
CREATE TABLE "public"."otps" (
    "otp_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "code_hash" VARCHAR(255) NOT NULL,
    "user_id" UUID NOT NULL,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
    "verified_at" TIMESTAMPTZ(6),
    "purpose" VARCHAR(50),

    CONSTRAINT "otps_pkey" PRIMARY KEY ("otp_id")
);

-- CreateTable
CREATE TABLE "public"."sessions" (
    "session_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "user_agent" TEXT,
    "browser_name" VARCHAR(255),
    "browser_version" VARCHAR(255),
    "os_name" VARCHAR(255),
    "os_version" VARCHAR(255),
    "device_vendor" VARCHAR(255),
    "device_model" VARCHAR(255),
    "device_type" VARCHAR(255),
    "ip_address" INET,
    "refresh_token_hash" VARCHAR(255),
    "active" BOOLEAN DEFAULT true,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
    "last_activity" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("session_id")
);

-- CreateTable
CREATE TABLE "public"."users" (
    "user_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" VARCHAR(255) NOT NULL,
    "password" VARCHAR(255) NOT NULL,
    "hashed_refresh_token" VARCHAR(255),
    "bio" TEXT,
    "profile_pic_url" VARCHAR(255),
    "is_verified" BOOLEAN DEFAULT false,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
    "username" VARCHAR(255) NOT NULL,
    "totp_secret" VARCHAR(255),
    "is_2fa_enabled" BOOLEAN DEFAULT false,
    "is_active" BOOLEAN DEFAULT true,

    CONSTRAINT "users_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "public"."wallets" (
    "wallet_address" VARCHAR(255) NOT NULL,
    "user_id" UUID NOT NULL,
    "private_key" TEXT NOT NULL,
    "public_key" VARCHAR(255) NOT NULL,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
    "wallet_pin" VARCHAR(255),

    CONSTRAINT "wallets_pkey" PRIMARY KEY ("wallet_address")
);

-- CreateIndex
CREATE INDEX "idx_otps_expires_at" ON "public"."otps"("expires_at");

-- CreateIndex
CREATE INDEX "idx_otps_user_id" ON "public"."otps"("user_id");

-- CreateIndex
CREATE INDEX "idx_sessions_user_id" ON "public"."sessions"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "public"."users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "public"."users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "wallets_user_id_key" ON "public"."wallets"("user_id");

-- CreateIndex
CREATE INDEX "idx_wallets_public_key" ON "public"."wallets"("wallet_address");

-- CreateIndex
CREATE INDEX "idx_wallets_user_id" ON "public"."wallets"("user_id");

-- AddForeignKey
ALTER TABLE "public"."otps" ADD CONSTRAINT "fk_otp_user" FOREIGN KEY ("user_id") REFERENCES "public"."users"("user_id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."sessions" ADD CONSTRAINT "fk_sessions_user_id" FOREIGN KEY ("user_id") REFERENCES "public"."users"("user_id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."wallets" ADD CONSTRAINT "fk_wallets_user_id" FOREIGN KEY ("user_id") REFERENCES "public"."users"("user_id") ON DELETE CASCADE ON UPDATE NO ACTION;
