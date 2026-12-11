-- CreateTable
CREATE TABLE "lots" (
    "id" TEXT NOT NULL,
    "exploitationId" TEXT NOT NULL,
    "siteId" TEXT,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "species" TEXT NOT NULL,
    "productionType" TEXT NOT NULL,
    "breed" TEXT,
    "arrivalDate" TIMESTAMP(3) NOT NULL,
    "initialCount" INTEGER NOT NULL,
    "currentCount" INTEGER NOT NULL,
    "notes" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "closedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "lots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "animal_movements" (
    "id" TEXT NOT NULL,
    "lotId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "reason" TEXT,
    "reference" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "animal_movements_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "lots_exploitationId_idx" ON "lots"("exploitationId");

-- CreateIndex
CREATE INDEX "lots_siteId_idx" ON "lots"("siteId");

-- CreateIndex
CREATE UNIQUE INDEX "lots_exploitationId_code_key" ON "lots"("exploitationId", "code");

-- CreateIndex
CREATE INDEX "animal_movements_lotId_idx" ON "animal_movements"("lotId");

-- CreateIndex
CREATE INDEX "animal_movements_date_idx" ON "animal_movements"("date");

-- AddForeignKey
ALTER TABLE "lots" ADD CONSTRAINT "lots_exploitationId_fkey" FOREIGN KEY ("exploitationId") REFERENCES "exploitations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lots" ADD CONSTRAINT "lots_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "animal_movements" ADD CONSTRAINT "animal_movements_lotId_fkey" FOREIGN KEY ("lotId") REFERENCES "lots"("id") ON DELETE CASCADE ON UPDATE CASCADE;
