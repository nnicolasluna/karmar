/*
  Warnings:

  - The `state` column on the `working` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "public"."WorkingState" AS ENUM ('creado', 'en_proceso', 'observado', 'finalizado');

-- AlterTable
ALTER TABLE "public"."working" DROP COLUMN "state",
ADD COLUMN     "state" "public"."WorkingState";
