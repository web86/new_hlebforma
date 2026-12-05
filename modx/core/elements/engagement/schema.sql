-- One row per public editorial resource incarnation and anonymous browser.
-- The CLI installer replaces __PREFIX__ with the configured MODX table prefix.
CREATE TABLE IF NOT EXISTS `__PREFIX__hf_engagement` (
  resource_id INT UNSIGNED NOT NULL,
  resource_createdon BIGINT UNSIGNED NOT NULL,
  visitor_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  view_count BIGINT UNSIGNED NOT NULL DEFAULT 0,
  last_view_at DATETIME NULL DEFAULT NULL,
  liked TINYINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (resource_id, resource_createdon, visitor_hash)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
