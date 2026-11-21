-- AlterTable
ALTER TABLE "SiteSetting" ADD COLUMN "routesHtml" TEXT;
ALTER TABLE "SiteSetting" ADD COLUMN "routesMapUrl" TEXT;

-- CreateTable
CREATE TABLE "GpxFile" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "url" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0
);
