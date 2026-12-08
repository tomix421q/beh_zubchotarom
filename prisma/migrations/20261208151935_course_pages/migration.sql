-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_GpxFile" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "url" TEXT,
    "mapUrl" TEXT,
    "html" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0
);
INSERT INTO "new_GpxFile" ("description", "id", "name", "order", "url") SELECT "description", "id", "name", "order", "url" FROM "GpxFile";
DROP TABLE "GpxFile";
ALTER TABLE "new_GpxFile" RENAME TO "GpxFile";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
