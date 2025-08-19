-- CreateTable
CREATE TABLE "TimelineEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "filePath" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "ts" DATETIME NOT NULL,
    "metaMessage" TEXT,
    "metaAuthor" TEXT,
    "sha" TEXT,
    "baseHash" TEXT,
    "patch" TEXT,
    "noteId" TEXT,
    CONSTRAINT "TimelineEvent_noteId_fkey" FOREIGN KEY ("noteId") REFERENCES "Note" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "TimelineEvent_filePath_idx" ON "TimelineEvent"("filePath");

-- CreateIndex
CREATE INDEX "TimelineEvent_ts_idx" ON "TimelineEvent"("ts");

-- CreateIndex
CREATE INDEX "TimelineEvent_kind_idx" ON "TimelineEvent"("kind");
