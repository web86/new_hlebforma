-- Replace modx_ with the actual MODX table prefix. Run once in the staging database.
CREATE TABLE IF NOT EXISTS `modx_hf_favorites` (
  `customer_id` INT UNSIGNED NOT NULL,
  `customer_created_at` VARCHAR(32) NOT NULL,
  `product_id` INT UNSIGNED NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`customer_id`, `customer_created_at`, `product_id`),
  KEY `hf_favorites_product` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
