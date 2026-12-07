-- CreateTable
CREATE TABLE `User` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `role` ENUM('ADMIN', 'PETUGAS') NOT NULL DEFAULT 'PETUGAS',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `User_email_key`(`email`),
    INDEX `User_role_idx`(`role`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Inspection` (
    `id` VARCHAR(191) NOT NULL,
    `houseNumber` VARCHAR(191) NOT NULL,
    `address` VARCHAR(191) NOT NULL,
    `inspectionDate` DATETIME(3) NOT NULL,
    `ventilationCondition` ENUM('MEMADAI', 'TERBATAS') NOT NULL,
    `windowCondition` ENUM('SERING_DIBUKA', 'JARANG_DIBUKA') NOT NULL,
    `airCondition` ENUM('TIDAK_PENGAP', 'PENGAP') NOT NULL,
    `occupantComplaint` ENUM('ADA', 'TIDAK_ADA') NOT NULL,
    `officerNotes` TEXT NULL,
    `followUpStatus` ENUM('BELUM_DITINDAKLANJUTI', 'DALAM_PROSES', 'SELESAI') NOT NULL DEFAULT 'BELUM_DITINDAKLANJUTI',
    `recommendation` TEXT NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Inspection_houseNumber_idx`(`houseNumber`),
    INDEX `Inspection_address_idx`(`address`),
    INDEX `Inspection_inspectionDate_idx`(`inspectionDate`),
    INDEX `Inspection_ventilationCondition_idx`(`ventilationCondition`),
    INDEX `Inspection_followUpStatus_idx`(`followUpStatus`),
    INDEX `Inspection_userId_idx`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Inspection` ADD CONSTRAINT `Inspection_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
