-- Create AssetCategory table
CREATE TABLE "AssetCategory" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AssetCategory_pkey" PRIMARY KEY ("id")
);

-- Unique category names
CREATE UNIQUE INDEX "AssetCategory_name_key"
ON "AssetCategory"("name");

-- Copy existing asset categories before removing the old column
INSERT INTO "AssetCategory" ("name")
SELECT DISTINCT "category"
FROM "Asset"
WHERE "category" IS NOT NULL
  AND TRIM("category") <> '';

-- Add the new categoryId column
ALTER TABLE "Asset"
ADD COLUMN "categoryId" INTEGER;

-- Connect existing assets to their new categories
UPDATE "Asset" a
SET "categoryId" = c."id"
FROM "AssetCategory" c
WHERE a."category" = c."name";

-- Remove old category text column
ALTER TABLE "Asset"
DROP COLUMN "category";

-- Add category foreign key
ALTER TABLE "Asset"
ADD CONSTRAINT "Asset_categoryId_fkey"
FOREIGN KEY ("categoryId")
REFERENCES "AssetCategory"("id")
ON DELETE SET NULL
ON UPDATE CASCADE;


-- Create AssetAssignment table
CREATE TABLE "AssetAssignment" (
    "id" SERIAL NOT NULL,
    "assetId" INTEGER NOT NULL,
    "employeeId" INTEGER NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "returnedAt" TIMESTAMP(3),
    "returnReason" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AssetAssignment_pkey" PRIMARY KEY ("id")
);

-- Indexes
CREATE INDEX "AssetAssignment_assetId_idx"
ON "AssetAssignment"("assetId");

CREATE INDEX "AssetAssignment_employeeId_idx"
ON "AssetAssignment"("employeeId");

CREATE INDEX "AssetAssignment_returnedAt_idx"
ON "AssetAssignment"("returnedAt");

-- Preserve existing employee assignments
INSERT INTO "AssetAssignment"
(
    "assetId",
    "employeeId",
    "assignedAt",
    "createdAt",
    "updatedAt"
)
SELECT
    "id",
    "employeeId",
    "updatedAt",
    "createdAt",
    "updatedAt"
FROM "Asset"
WHERE "employeeId" IS NOT NULL;

-- Assignment -> Asset relationship
ALTER TABLE "AssetAssignment"
ADD CONSTRAINT "AssetAssignment_assetId_fkey"
FOREIGN KEY ("assetId")
REFERENCES "Asset"("id")
ON DELETE CASCADE
ON UPDATE CASCADE;

-- Assignment -> Employee relationship
ALTER TABLE "AssetAssignment"
ADD CONSTRAINT "AssetAssignment_employeeId_fkey"
FOREIGN KEY ("employeeId")
REFERENCES "Employee"("id")
ON DELETE CASCADE
ON UPDATE CASCADE;
