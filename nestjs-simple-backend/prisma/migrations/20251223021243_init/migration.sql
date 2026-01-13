-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "meta";

-- CreateEnum
CREATE TYPE "public"."WorkingState" AS ENUM ('creado', 'en_proceso', 'observado', 'finalizado', 'cancelado');

-- CreateTable
CREATE TABLE "public"."role" (
    "id" BIGSERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "access_privileges" TEXT,
    "actions" TEXT,

    CONSTRAINT "role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."user_account" (
    "id" BIGSERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "position" TEXT,
    "role_id" BIGINT,
    "phone" TEXT,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "identification_number" TEXT,
    "admission_date" DATE,

    CONSTRAINT "user_account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."client" (
    "id" BIGSERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "country" TEXT,
    "contact" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "company_name" TEXT,
    "address" TEXT,
    "village" TEXT,
    "city" TEXT,
    "sale_type" TEXT,
    "turn" TEXT,
    "economic_activity" TEXT,
    "nit_ruc" TEXT,

    CONSTRAINT "client_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."provider" (
    "id" BIGSERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "contact" TEXT,
    "address" TEXT,
    "company_name" TEXT,
    "village" TEXT,
    "city" TEXT,
    "sale_type" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "turn" TEXT,
    "economic_activity" TEXT,
    "nit_ruc" TEXT,

    CONSTRAINT "provider_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."charge" (
    "id" BIGSERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "notes" TEXT,

    CONSTRAINT "charge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."service" (
    "id" BIGSERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" TEXT,
    "category" TEXT,

    CONSTRAINT "service_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."consignee" (
    "id" BIGSERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "contact" TEXT,
    "notes" TEXT,
    "company_name" TEXT,
    "village" TEXT,
    "city" TEXT,
    "sale_type" TEXT,
    "turn" TEXT,
    "economic_activity" TEXT,
    "nit_ruc" TEXT,

    CONSTRAINT "consignee_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."container_type" (
    "id" BIGSERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "material" TEXT,
    "dimensions" TEXT,
    "notes" TEXT,

    CONSTRAINT "container_type_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."product" (
    "id" BIGSERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "cost" DECIMAL,
    "description" TEXT,
    "type" TEXT,
    "provider_id" BIGINT,

    CONSTRAINT "product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."working_additional_data" (
    "id" BIGSERIAL NOT NULL,
    "epi_translate_date" DATE,
    "empty_return" DATE,
    "paid_gate" DATE,
    "demurrage" DATE,

    CONSTRAINT "working_additional_data_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."invoice" (
    "id" BIGSERIAL NOT NULL,
    "invoice_number" TEXT,
    "net_value" DECIMAL,
    "iva" DECIMAL,
    "gross_value" DECIMAL,
    "issue_date" DATE,
    "pay_date" DATE,
    "state" TEXT,
    "word" TEXT,
    "total_working_purchase" DECIMAL,
    "total_working_sale" DECIMAL,
    "expiration_date" DATE,

    CONSTRAINT "invoice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."working" (
    "id" BIGSERIAL NOT NULL,
    "working_number" TEXT,
    "ship" TEXT,
    "client_id" BIGINT,
    "consignee_id" BIGINT,
    "destiny" TEXT,
    "bl_booking" TEXT,
    "state" "public"."WorkingState",
    "purchase_total" DECIMAL,
    "sale_total" DECIMAL,
    "profit_loss" DECIMAL,
    "invoice_id" BIGINT,
    "working_additional_data_id" BIGINT,
    "create_user_id" BIGINT,

    CONSTRAINT "working_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."working_purchase" (
    "id" BIGSERIAL NOT NULL,
    "working_id" BIGINT,
    "product_id" BIGINT,
    "gross_value" DECIMAL,
    "net_value" DECIMAL,
    "iva" DECIMAL,
    "invoice_number" TEXT,
    "state" TEXT,
    "purchase_order_date" DATE,
    "notes" TEXT,

    CONSTRAINT "working_purchase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."working_sale" (
    "id" BIGSERIAL NOT NULL,
    "working_id" BIGINT,
    "service_id" BIGINT,
    "client_id" BIGINT,
    "type" TEXT,
    "category" TEXT,
    "state" TEXT,
    "container_type_id" BIGINT,
    "charge_id" BIGINT,
    "weight" DECIMAL,
    "quantity" INTEGER,
    "net_value" DECIMAL,
    "gross_value" DECIMAL,
    "iva" DECIMAL,
    "turn" TEXT,
    "brand_container" TEXT,
    "reception_date" DATE,
    "operation_date" DATE,
    "sale_order_date" DATE,
    "storage" TEXT,
    "notes" TEXT,

    CONSTRAINT "working_sale_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_account_username_key" ON "public"."user_account"("username");

-- CreateIndex
CREATE UNIQUE INDEX "user_account_email_key" ON "public"."user_account"("email");

-- AddForeignKey
ALTER TABLE "public"."user_account" ADD CONSTRAINT "user_account_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "public"."role"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."product" ADD CONSTRAINT "product_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "public"."provider"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."working" ADD CONSTRAINT "working_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "public"."client"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."working" ADD CONSTRAINT "working_consignee_id_fkey" FOREIGN KEY ("consignee_id") REFERENCES "public"."consignee"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."working" ADD CONSTRAINT "working_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "public"."invoice"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."working" ADD CONSTRAINT "working_working_additional_data_id_fkey" FOREIGN KEY ("working_additional_data_id") REFERENCES "public"."working_additional_data"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."working" ADD CONSTRAINT "working_create_user_id_fkey" FOREIGN KEY ("create_user_id") REFERENCES "public"."user_account"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."working_purchase" ADD CONSTRAINT "working_purchase_working_id_fkey" FOREIGN KEY ("working_id") REFERENCES "public"."working"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."working_purchase" ADD CONSTRAINT "working_purchase_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."working_sale" ADD CONSTRAINT "working_sale_working_id_fkey" FOREIGN KEY ("working_id") REFERENCES "public"."working"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."working_sale" ADD CONSTRAINT "working_sale_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "public"."service"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."working_sale" ADD CONSTRAINT "working_sale_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "public"."client"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."working_sale" ADD CONSTRAINT "working_sale_container_type_id_fkey" FOREIGN KEY ("container_type_id") REFERENCES "public"."container_type"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."working_sale" ADD CONSTRAINT "working_sale_charge_id_fkey" FOREIGN KEY ("charge_id") REFERENCES "public"."charge"("id") ON DELETE SET NULL ON UPDATE CASCADE;
