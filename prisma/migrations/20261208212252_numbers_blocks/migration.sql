-- CreateTable
CREATE TABLE "NumbersBlock" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "title" TEXT,
    "html" TEXT,
    "chartUrl" TEXT,
    "chartHeight" TEXT NOT NULL DEFAULT 'medium'
);
