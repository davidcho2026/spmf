-- CreateTable
CREATE TABLE "Requirement" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "category" TEXT NOT NULL DEFAULT '기능',
    "classif" TEXT,
    "rfpNo" TEXT,
    "subNo" TEXT,
    "name" TEXT NOT NULL,
    "detail" TEXT,
    "acceptance" TEXT NOT NULL DEFAULT '수용',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Requirement_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Requirement_projectId_sortOrder_idx" ON "Requirement"("projectId", "sortOrder");
