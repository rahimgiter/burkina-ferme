-- CreateTable
CREATE TABLE "health_events" (
    "id" TEXT NOT NULL,
    "exploitationId" TEXT NOT NULL,
    "lotId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "productName" TEXT,
    "productBatch" TEXT,
    "dose" TEXT,
    "route" TEXT,
    "responsibleName" TEXT,
    "withdrawalDays" INTEGER,
    "nextDueDate" TIMESTAMP(3),
    "observations" TEXT,
    "notes" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "health_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "health_events_exploitationId_idx" ON "health_events"("exploitationId");

-- CreateIndex
CREATE INDEX "health_events_lotId_idx" ON "health_events"("lotId");

-- CreateIndex
CREATE INDEX "health_events_date_idx" ON "health_events"("date");

-- AddForeignKey
ALTER TABLE "health_events" ADD CONSTRAINT "health_events_exploitationId_fkey" FOREIGN KEY ("exploitationId") REFERENCES "exploitations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "health_events" ADD CONSTRAINT "health_events_lotId_fkey" FOREIGN KEY ("lotId") REFERENCES "lots"("id") ON DELETE CASCADE ON UPDATE CASCADE;
