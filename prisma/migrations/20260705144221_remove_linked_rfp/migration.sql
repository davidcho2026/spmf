/*
  Warnings:

  - You are about to drop the column `linkedRfp` on the `RequirementSpec` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_RequirementSpec" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "iaId" TEXT NOT NULL,
    "systemType" TEXT NOT NULL DEFAULT '선택',
    "status" TEXT NOT NULL DEFAULT '접수대기',
    "menuPath" TEXT,
    "name" TEXT NOT NULL,
    "detail" TEXT,
    "review" TEXT,
    "confirmed" TEXT,
    "importance" TEXT NOT NULL DEFAULT '중',
    "files" TEXT,
    "requester" TEXT,
    "receiver" TEXT,
    "requestDate" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "RequirementSpec_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_RequirementSpec" ("confirmed", "createdAt", "detail", "files", "iaId", "id", "importance", "menuPath", "name", "projectId", "receiver", "requestDate", "requester", "review", "sortOrder", "status", "systemType", "updatedAt") SELECT "confirmed", "createdAt", "detail", "files", "iaId", "id", "importance", "menuPath", "name", "projectId", "receiver", "requestDate", "requester", "review", "sortOrder", "status", "systemType", "updatedAt" FROM "RequirementSpec";
DROP TABLE "RequirementSpec";
ALTER TABLE "new_RequirementSpec" RENAME TO "RequirementSpec";
CREATE INDEX "RequirementSpec_projectId_sortOrder_idx" ON "RequirementSpec"("projectId", "sortOrder");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
