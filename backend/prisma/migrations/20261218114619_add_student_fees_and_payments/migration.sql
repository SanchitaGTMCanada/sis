-- CreateTable
CREATE TABLE `StudentFee` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(150) NOT NULL,
    `description` TEXT NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `dueDate` DATETIME(3) NULL,
    `referenceNumber` VARCHAR(100) NULL,
    `studentId` INTEGER NOT NULL,
    `academicTermId` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `StudentFee_referenceNumber_key`(`referenceNumber`),
    INDEX `StudentFee_studentId_idx`(`studentId`),
    INDEX `StudentFee_academicTermId_idx`(`academicTermId`),
    INDEX `StudentFee_dueDate_idx`(`dueDate`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `FeePayment` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `amount` DECIMAL(12, 2) NOT NULL,
    `paymentDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `paymentMethod` ENUM('CASH', 'BANK_TRANSFER', 'CREDIT_CARD', 'DEBIT_CARD', 'ONLINE', 'OTHER') NOT NULL DEFAULT 'OTHER',
    `status` ENUM('PENDING', 'CREDITED', 'FAILED', 'REFUNDED') NOT NULL DEFAULT 'PENDING',
    `transactionReference` VARCHAR(150) NULL,
    `notes` TEXT NULL,
    `studentFeeId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `FeePayment_transactionReference_key`(`transactionReference`),
    INDEX `FeePayment_studentFeeId_idx`(`studentFeeId`),
    INDEX `FeePayment_status_idx`(`status`),
    INDEX `FeePayment_paymentDate_idx`(`paymentDate`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `StudentFee` ADD CONSTRAINT `StudentFee_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `Student`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StudentFee` ADD CONSTRAINT `StudentFee_academicTermId_fkey` FOREIGN KEY (`academicTermId`) REFERENCES `AcademicTerm`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `FeePayment` ADD CONSTRAINT `FeePayment_studentFeeId_fkey` FOREIGN KEY (`studentFeeId`) REFERENCES `StudentFee`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
