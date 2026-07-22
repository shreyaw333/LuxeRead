-- LuxeRead schema
-- Models a multi-brand editorial subscription business: readers, mastheads
-- (magazine titles), the subscriptions linking them, and the engagement
-- events used to derive churn risk and lifetime value downstream.

CREATE DATABASE IF NOT EXISTS luxeread;
USE luxeread;

DROP TABLE IF EXISTS engagement_events;
DROP TABLE IF EXISTS subscriptions;
DROP TABLE IF EXISTS subscribers;
DROP TABLE IF EXISTS magazines;

CREATE TABLE magazines (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  brand_family VARCHAR(120) NOT NULL,
  category VARCHAR(60) NOT NULL,
  cover_price_cents INT NOT NULL,
  annual_price_cents INT NOT NULL,
  launch_year INT NOT NULL,
  is_digital_only BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE subscribers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(80) NOT NULL,
  last_name VARCHAR(80) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  city VARCHAR(120) NOT NULL,
  country VARCHAR(80) NOT NULL,
  joined_at DATE NOT NULL,
  tier ENUM('digital', 'print', 'all_access', 'patron') NOT NULL DEFAULT 'digital'
);

CREATE TABLE subscriptions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  subscriber_id INT NOT NULL,
  magazine_id INT NOT NULL,
  status ENUM('active', 'paused', 'lapsed', 'cancelled') NOT NULL DEFAULT 'active',
  started_at DATE NOT NULL,
  renews_at DATE NOT NULL,
  auto_renew BOOLEAN NOT NULL DEFAULT TRUE,
  price_paid_cents INT NOT NULL,
  FOREIGN KEY (subscriber_id) REFERENCES subscribers(id) ON DELETE CASCADE,
  FOREIGN KEY (magazine_id) REFERENCES magazines(id) ON DELETE CASCADE
);

CREATE TABLE engagement_events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  subscriber_id INT NOT NULL,
  magazine_id INT NOT NULL,
  event_type ENUM('issue_opened', 'article_read', 'shared', 'app_session', 'support_ticket') NOT NULL,
  occurred_at DATETIME NOT NULL,
  duration_seconds INT DEFAULT 0,
  FOREIGN KEY (subscriber_id) REFERENCES subscribers(id) ON DELETE CASCADE,
  FOREIGN KEY (magazine_id) REFERENCES magazines(id) ON DELETE CASCADE
);

CREATE INDEX idx_subscriptions_subscriber ON subscriptions(subscriber_id);
CREATE INDEX idx_subscriptions_magazine ON subscriptions(magazine_id);
CREATE INDEX idx_events_subscriber ON engagement_events(subscriber_id);
CREATE INDEX idx_events_occurred ON engagement_events(occurred_at);
