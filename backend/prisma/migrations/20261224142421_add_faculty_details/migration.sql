-- AlterTable
ALTER TABLE `Staff` ADD COLUMN `biography` TEXT NULL,
    ADD COLUMN `experience` INTEGER NULL,
    ADD COLUMN `qualification` VARCHAR(255) NULL,
    ADD COLUMN `specialization` VARCHAR(255) NULL;
