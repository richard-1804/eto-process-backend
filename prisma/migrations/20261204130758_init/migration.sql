-- CreateTable
CREATE TABLE `shifts` (
    `id_shifts_pk` INTEGER NOT NULL DEFAULT 1,
    `data` VARCHAR(10) NOT NULL DEFAULT '',
    `turno` VARCHAR(1) NOT NULL DEFAULT '1',
    `turma` VARCHAR(1) NOT NULL DEFAULT 'A',
    `semana` VARCHAR(3) NOT NULL DEFAULT '',
    `ano` VARCHAR(4) NOT NULL DEFAULT '',
    `insp_vulc` VARCHAR(100) NOT NULL DEFAULT '',
    `insp_const` VARCHAR(100) NOT NULL DEFAULT '',
    `passagem` VARCHAR(200) NOT NULL DEFAULT 'sem anomalias',
    `obs` VARCHAR(2000) NOT NULL DEFAULT '',
    `auto_shift` BOOLEAN NOT NULL DEFAULT true,
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id_shifts_pk`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `areas` (
    `id_areas_pk` INTEGER NOT NULL AUTO_INCREMENT,
    `slug` VARCHAR(80) NOT NULL,
    `label` VARCHAR(80) NOT NULL,
    `position` INTEGER NOT NULL DEFAULT 0,

    UNIQUE INDEX `areas_slug_key`(`slug`),
    PRIMARY KEY (`id_areas_pk`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `statuses` (
    `id_statuses_pk` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(80) NOT NULL,
    `position` INTEGER NOT NULL DEFAULT 0,

    UNIQUE INDEX `statuses_name_key`(`name`),
    PRIMARY KEY (`id_statuses_pk`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cards` (
    `id_cards_pk` INTEGER NOT NULL AUTO_INCREMENT,
    `areas_slug_fk` VARCHAR(80) NOT NULL,
    `status` VARCHAR(80) NOT NULL DEFAULT 'Em andamento',
    `cr` VARCHAR(100) NOT NULL DEFAULT '',
    `cav` VARCHAR(100) NOT NULL DEFAULT '',
    `med` VARCHAR(150) NOT NULL DEFAULT '',
    `turma` VARCHAR(1) NOT NULL DEFAULT 'A',
    `sit` VARCHAR(2000) NOT NULL DEFAULT '',
    `acao` VARCHAR(2000) NOT NULL DEFAULT '',
    `resp` VARCHAR(100) NOT NULL DEFAULT '',
    `crit` VARCHAR(200) NOT NULL DEFAULT '',
    `data` VARCHAR(10) NOT NULL DEFAULT '',
    `turno` VARCHAR(1) NOT NULL DEFAULT '1',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `cards_areas_slug_fk_idx`(`areas_slug_fk`),
    INDEX `cards_data_idx`(`data`),
    PRIMARY KEY (`id_cards_pk`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `attachments` (
    `id_attachments_pk` INTEGER NOT NULL AUTO_INCREMENT,
    `cards_id_fk` INTEGER NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `mime` VARCHAR(120) NOT NULL DEFAULT 'application/octet-stream',
    `size` INTEGER NOT NULL,
    `content` LONGBLOB NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `attachments_cards_id_fk_idx`(`cards_id_fk`),
    PRIMARY KEY (`id_attachments_pk`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `history` (
    `id_history_pk` INTEGER NOT NULL AUTO_INCREMENT,
    `txt` TEXT NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id_history_pk`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `archived_reports` (
    `id_archived_reports_pk` INTEGER NOT NULL AUTO_INCREMENT,
    `data` VARCHAR(10) NOT NULL,
    `turno` VARCHAR(1) NOT NULL,
    `turma` VARCHAR(1) NOT NULL,
    `snapshot` JSON NOT NULL,
    `saved_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `archived_reports_data_turno_turma_key`(`data`, `turno`, `turma`),
    PRIMARY KEY (`id_archived_reports_pk`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `cards` ADD CONSTRAINT `cards_areas_slug_fk_fkey` FOREIGN KEY (`areas_slug_fk`) REFERENCES `areas`(`slug`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `attachments` ADD CONSTRAINT `attachments_cards_id_fk_fkey` FOREIGN KEY (`cards_id_fk`) REFERENCES `cards`(`id_cards_pk`) ON DELETE CASCADE ON UPDATE RESTRICT;
