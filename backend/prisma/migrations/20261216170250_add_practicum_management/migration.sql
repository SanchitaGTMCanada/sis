-- CreateTable
CREATE TABLE `PracticumRequirement` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(150) NOT NULL,
    `description` TEXT NULL,
    `requiredHours` DECIMAL(7, 2) NOT NULL,
    `isRequired` BOOLEAN NOT NULL DEFAULT true,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `programId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `PracticumRequirement_programId_idx`(`programId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PracticumPlacement` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `placementName` VARCHAR(200) NOT NULL,
    `organization` VARCHAR(200) NOT NULL,
    `location` VARCHAR(255) NULL,
    `contactName` VARCHAR(150) NULL,
    `contactEmail` VARCHAR(191) NULL,
    `contactPhone` VARCHAR(30) NULL,
    `startDate` DATETIME(3) NULL,
    `endDate` DATETIME(3) NULL,
    `requiredHours` DECIMAL(7, 2) NOT NULL,
    `completedHours` DECIMAL(7, 2) NOT NULL DEFAULT 0,
    `status` ENUM('NOT_STARTED', 'PLANNED', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD', 'CANCELLED') NOT NULL DEFAULT 'PLANNED',
    `studentId` INTEGER NOT NULL,
    `programId` INTEGER NOT NULL,
    `requirementId` INTEGER NULL,
    `internalSupervisorId` INTEGER NULL,
    `notes` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `PracticumPlacement_studentId_idx`(`studentId`),
    INDEX `PracticumPlacement_programId_idx`(`programId`),
    INDEX `PracticumPlacement_status_idx`(`status`),
    INDEX `PracticumPlacement_internalSupervisorId_idx`(`internalSupervisorId`),
    INDEX `PracticumPlacement_requirementId_idx`(`requirementId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PracticumHourLog` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `practicumId` INTEGER NOT NULL,
    `date` DATETIME(3) NOT NULL,
    `hours` DECIMAL(6, 2) NOT NULL,
    `activity` TEXT NULL,
    `notes` TEXT NULL,
    `approvalStatus` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `reviewedById` INTEGER NULL,
    `reviewedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `PracticumHourLog_practicumId_idx`(`practicumId`),
    INDEX `PracticumHourLog_approvalStatus_idx`(`approvalStatus`),
    INDEX `PracticumHourLog_reviewedById_idx`(`reviewedById`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PracticumApproval` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `practicumId` INTEGER NOT NULL,
    `approvalType` ENUM('PLACEMENT', 'HOURS', 'COMPLETION') NOT NULL,
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `approvedById` INTEGER NULL,
    `comments` TEXT NULL,
    `approvedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `PracticumApproval_practicumId_idx`(`practicumId`),
    INDEX `PracticumApproval_status_idx`(`status`),
    INDEX `PracticumApproval_approvedById_idx`(`approvedById`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CredentialAward` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `credentialName` VARCHAR(200) NOT NULL,
    `credentialType` VARCHAR(100) NOT NULL,
    `awardDate` DATETIME(3) NOT NULL,
    `referenceNumber` VARCHAR(100) NULL,
    `notes` TEXT NULL,
    `studentId` INTEGER NOT NULL,
    `programId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `CredentialAward_referenceNumber_key`(`referenceNumber`),
    INDEX `CredentialAward_studentId_idx`(`studentId`),
    INDEX `CredentialAward_programId_idx`(`programId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `PracticumRequirement` ADD CONSTRAINT `PracticumRequirement_programId_fkey` FOREIGN KEY (`programId`) REFERENCES `Program`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PracticumPlacement` ADD CONSTRAINT `PracticumPlacement_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `Student`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PracticumPlacement` ADD CONSTRAINT `PracticumPlacement_programId_fkey` FOREIGN KEY (`programId`) REFERENCES `Program`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PracticumPlacement` ADD CONSTRAINT `PracticumPlacement_requirementId_fkey` FOREIGN KEY (`requirementId`) REFERENCES `PracticumRequirement`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PracticumPlacement` ADD CONSTRAINT `PracticumPlacement_internalSupervisorId_fkey` FOREIGN KEY (`internalSupervisorId`) REFERENCES `Staff`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PracticumHourLog` ADD CONSTRAINT `PracticumHourLog_practicumId_fkey` FOREIGN KEY (`practicumId`) REFERENCES `PracticumPlacement`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PracticumHourLog` ADD CONSTRAINT `PracticumHourLog_reviewedById_fkey` FOREIGN KEY (`reviewedById`) REFERENCES `Staff`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PracticumApproval` ADD CONSTRAINT `PracticumApproval_practicumId_fkey` FOREIGN KEY (`practicumId`) REFERENCES `PracticumPlacement`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PracticumApproval` ADD CONSTRAINT `PracticumApproval_approvedById_fkey` FOREIGN KEY (`approvedById`) REFERENCES `Staff`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CredentialAward` ADD CONSTRAINT `CredentialAward_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `Student`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CredentialAward` ADD CONSTRAINT `CredentialAward_programId_fkey` FOREIGN KEY (`programId`) REFERENCES `Program`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
