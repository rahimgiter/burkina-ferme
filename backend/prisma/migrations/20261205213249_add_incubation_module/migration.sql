-- CreateTable
CREATE TABLE "incubators" (
    "id" TEXT NOT NULL,
    "exploitationId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL,
    "location" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "incubators_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "incubation_cycles" (
    "id" TEXT NOT NULL,
    "exploitationId" TEXT NOT NULL,
    "incubatorId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "species" TEXT NOT NULL,
    "eggOrigin" TEXT,
    "eggCount" INTEGER NOT NULL,
    "incubationDays" INTEGER NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "expectedHatchDate" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'incubating',
    "mirageDate" TIMESTAMP(3),
    "fertileEggs" INTEGER,
    "discardedEggs" INTEGER,
    "mirageNotes" TEXT,
    "hatchedAt" TIMESTAMP(3),
    "hatchedCount" INTEGER,
    "weakCount" INTEGER,
    "deadInShell" INTEGER,
    "hatchNotes" TEXT,
    "createdLotId" TEXT,
    "notes" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "incubation_cycles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "incubators_exploitationId_idx" ON "incubators"("exploitationId");

-- CreateIndex
CREATE UNIQUE INDEX "incubators_exploitationId_code_key" ON "incubators"("exploitationId", "code");

-- CreateIndex
CREATE INDEX "incubation_cycles_exploitationId_idx" ON "incubation_cycles"("exploitationId");

-- CreateIndex
CREATE INDEX "incubation_cycles_incubatorId_idx" ON "incubation_cycles"("incubatorId");

-- CreateIndex
CREATE INDEX "incubation_cycles_status_idx" ON "incubation_cycles"("status");

-- CreateIndex
CREATE UNIQUE INDEX "incubation_cycles_exploitationId_code_key" ON "incubation_cycles"("exploitationId", "code");

-- AddForeignKey
ALTER TABLE "incubators" ADD CONSTRAINT "incubators_exploitationId_fkey" FOREIGN KEY ("exploitationId") REFERENCES "exploitations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "incubation_cycles" ADD CONSTRAINT "incubation_cycles_exploitationId_fkey" FOREIGN KEY ("exploitationId") REFERENCES "exploitations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "incubation_cycles" ADD CONSTRAINT "incubation_cycles_incubatorId_fkey" FOREIGN KEY ("incubatorId") REFERENCES "incubators"("id") ON DELETE CASCADE ON UPDATE CASCADE;
