-- Replace modx_ with the actual MODX table prefix, if different.
-- Run once in the database used by staging; no changes to MiniShop3 tables.
CREATE TABLE IF NOT EXISTS `modx_hf_yandex_accounts` (
  `subject` CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `customer_id` INT UNSIGNED NOT NULL,
  `customer_created_at` VARCHAR(32) NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`subject`),
  UNIQUE KEY `hf_yandex_customer` (`customer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
