-- AlterTable
ALTER TABLE `Admission` ADD COLUMN `academicTermId` INTEGER NULL,
    ADD COLUMN `address` TEXT NULL,
    ADD COLUMN `city` VARCHAR(100) NULL,
    ADD COLUMN `country` VARCHAR(100) NULL,
    ADD COLUMN `dateOfBirth` DATETIME(3) NULL,
    ADD COLUMN `gender` VARCHAR(30) NULL,
    ADD COLUMN `graduationYear` INTEGER NULL,
    ADD COLUMN `highestEducation` VARCHAR(150) NULL,
    ADD COLUMN `intakeName` VARCHAR(100) NULL,
    ADD COLUMN `offerExpiresAt` DATETIME(3) NULL,
    ADD COLUMN `offerIssuedAt` DATETIME(3) NULL,
    ADD COLUMN `offerNotes` TEXT NULL,
    ADD COLUMN `offerResponse` ENUM('NOT_ISSUED', 'PENDING', 'ACCEPTED', 'DECLINED') NOT NULL DEFAULT 'NOT_ISSUED',
    ADD COLUMN `offerResponseAt` DATETIME(3) NULL,
    ADD COLUMN `postalCode` VARCHAR(20) NULL,
    ADD COLUMN `previousInstitution` VARCHAR(200) NULL,
    ADD COLUMN `province` VARCHAR(100) NULL;

-- CreateTable
CREATE TABLE `AdmissionDocument` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `admissionId` INTEGER NOT NULL,
    `documentType` ENUM('IDENTIFICATION', 'ACADEMIC_TRANSCRIPT', 'CERTIFICATE', 'RESUME', 'OTHER') NOT NULL DEFAULT 'OTHER',
    `originalName` VARCHAR(255) NOT NULL,
    `storedName` VARCHAR(255) NOT NULL,
    `mimeType` VARCHAR(100) NOT NULL,
    `fileSize` INTEGER NOT NULL,
    `filePath` VARCHAR(500) NOT NULL,
    `uploadedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `AdmissionDocument_admissionId_idx`(`admissionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AdmissionHistory` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `admissionId` INTEGER NOT NULL,
    `previousStatus` ENUM('PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'WAITLISTED') NULL,
    `newStatus` ENUM('PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'WAITLISTED') NOT NULL,
    `action` VARCHAR(100) NOT NULL,
    `note` TEXT NULL,
    `changedBy` VARCHAR(150) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `AdmissionHistory_admissionId_idx`(`admissionId`),
    INDEX `AdmissionHistory_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `Admission_email_idx` ON `Admission`(`email`);

-- CreateIndex
CREATE INDEX `Admission_status_idx` ON `Admission`(`status`);

-- CreateIndex
CREATE INDEX `Admission_academicTermId_idx` ON `Admission`(`academicTermId`);

-- AddForeignKey
ALTER TABLE `Admission` ADD CONSTRAINT `Admission_academicTermId_fkey` FOREIGN KEY (`academicTermId`) REFERENCES `AcademicTerm`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AdmissionDocument` ADD CONSTRAINT `AdmissionDocument_admissionId_fkey` FOREIGN KEY (`admissionId`) REFERENCES `Admission`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AdmissionHistory` ADD CONSTRAINT `AdmissionHistory_admissionId_fkey` FOREIGN KEY (`admissionId`) REFERENCES `Admission`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- RenameIndex
ALTER TABLE `Admission` RENAME INDEX `Admission_programId_fkey` TO `Admission_programId_idx`;
