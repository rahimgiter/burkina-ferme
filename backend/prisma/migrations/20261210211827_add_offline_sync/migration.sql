/*
  Warnings:

  - A unique constraint covering the columns `[localId]` on the table `animal_movements` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[localId]` on the table `egg_collections` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "animal_movements" ADD COLUMN     "localId" TEXT;

-- AlterTable
ALTER TABLE "egg_collections" ADD COLUMN     "localId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "animal_movements_localId_key" ON "animal_movements"("localId");

-- CreateIndex
CREATE UNIQUE INDEX "egg_collections_localId_key" ON "egg_collections"("localId");
