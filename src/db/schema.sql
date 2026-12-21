CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL COMMENT 'bcrypt hash, never plain text',
  role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
  refreshToken VARCHAR(512) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- JWTs revoked by logout. Rows are only needed until the token would expire anyway.
CREATE TABLE IF NOT EXISTS revoked_tokens (
  jti CHAR(36) PRIMARY KEY,
  expires_at DATETIME NOT NULL,
  INDEX idx_revoked_tokens_expires_at (expires_at)
);
