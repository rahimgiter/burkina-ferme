-- CreateTable
CREATE TABLE "egg_collections" (
    "id" TEXT NOT NULL,
    "lotId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "totalCollected" INTEGER NOT NULL,
    "broken" INTEGER NOT NULL DEFAULT 0,
    "dirty" INTEGER NOT NULL DEFAULT 0,
    "cracked" INTEGER NOT NULL DEFAULT 0,
    "forIncubation" INTEGER NOT NULL DEFAULT 0,
    "sold" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "egg_collections_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "egg_collections_lotId_idx" ON "egg_collections"("lotId");

-- CreateIndex
CREATE INDEX "egg_collections_date_idx" ON "egg_collections"("date");

-- CreateIndex
CREATE UNIQUE INDEX "egg_collections_lotId_date_key" ON "egg_collections"("lotId", "date");

-- AddForeignKey
ALTER TABLE "egg_collections" ADD CONSTRAINT "egg_collections_lotId_fkey" FOREIGN KEY ("lotId") REFERENCES "lots"("id") ON DELETE CASCADE ON UPDATE CASCADE;
