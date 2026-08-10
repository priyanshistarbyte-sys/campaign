-- AdLedger Campaign — database schema.
-- Import this into your external/managed MySQL (the database the live app uses).
-- Leave the `users` table empty: on first visit the app shows a "Create the first
-- admin account" screen, so your first login becomes the admin. After that, new
-- people use the "Create an account" (register) link.

CREATE TABLE IF NOT EXISTS users (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(190) NOT NULL,
  pin_hash      VARCHAR(255) NOT NULL,
  is_admin      TINYINT(1) NOT NULL DEFAULT 0,
  active        TINYINT(1) NOT NULL DEFAULT 1,
  data_scope    VARCHAR(20) NOT NULL DEFAULT 'own',
  created_at    DATETIME NULL,
  updated_at    DATETIME NULL,
  UNIQUE KEY users_name_unique (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS meta_accounts (
  id                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name              VARCHAR(190) NOT NULL,
  username          VARCHAR(190) NULL,
  password          VARCHAR(190) NULL,
  auth              VARCHAR(190) NULL,
  email             VARCHAR(190) NULL,
  email_password    VARCHAR(190) NULL,
  recovery_email    VARCHAR(190) NULL,
  recovery_password VARCHAR(190) NULL,
  bm                TEXT NULL,
  ad_account_ids    TEXT NULL,
  page_url          VARCHAR(255) NULL,
  notes             TEXT NULL,
  owner_user_id     BIGINT UNSIGNED NULL,
  api_token         TEXT NULL,
  active            TINYINT(1) NOT NULL DEFAULT 1,
  created_at        DATETIME NULL,
  updated_at        DATETIME NULL,
  KEY meta_accounts_owner_idx (owner_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS meta_campaign_drafts (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  owner_user_id BIGINT UNSIGNED NOT NULL,
  position      INT NOT NULL DEFAULT 0,
  status        VARCHAR(30) NOT NULL DEFAULT 'draft',
  data          LONGTEXT NULL,
  created_at    DATETIME NULL,
  updated_at    DATETIME NULL,
  KEY drafts_owner_idx (owner_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS meta_ad_accounts (
  id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  act_id          VARCHAR(64) NOT NULL,
  name            VARCHAR(190) NULL,
  account_id      VARCHAR(64) NULL,
  meta_account_id BIGINT UNSIGNED NULL,
  active          TINYINT(1) NOT NULL DEFAULT 1,
  created_at      DATETIME NULL,
  updated_at      DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS meta_pages (
  id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  page_id         VARCHAR(64) NOT NULL,
  name            VARCHAR(190) NULL,
  meta_account_id BIGINT UNSIGNED NULL,
  act_id          VARCHAR(64) NULL,
  created_at      DATETIME NULL,
  updated_at      DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS meta_pixels (
  id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  pixel_id        VARCHAR(64) NOT NULL,
  name            VARCHAR(190) NULL,
  meta_account_id BIGINT UNSIGNED NULL,
  act_id          VARCHAR(64) NULL,
  created_at      DATETIME NULL,
  updated_at      DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
