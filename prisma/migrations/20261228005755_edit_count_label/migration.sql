/*
  Warnings:

  - You are about to drop the column `coutn` on the `rate_limits` table. All the data in the column will be lost.
  - Added the required column `count` to the `rate_limits` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_rate_limits" (
    "key" TEXT NOT NULL PRIMARY KEY,
    "count" INTEGER NOT NULL,
    "expires_at" DATETIME NOT NULL
);
INSERT INTO "new_rate_limits" ("expires_at", "key") SELECT "expires_at", "key" FROM "rate_limits";
DROP TABLE "rate_limits";
ALTER TABLE "new_rate_limits" RENAME TO "rate_limits";
CREATE INDEX "rate_limits_expires_at_idx" ON "rate_limits"("expires_at");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
