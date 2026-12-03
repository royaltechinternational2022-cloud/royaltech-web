-- RoyalTech Arbeidsrom — første skjema.
-- Skrevet for MySQL/MariaDB (Hostinger). bin/migrate.php oversetter automatisk til SQLite for lokal utvikling og tester.
-- Beløp lagres som heltall i øre (BIGINT) for å unngå avrundingsfeil. Tidsstempler lagres i UTC.

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'medarbeider',
  finance_access VARCHAR(10) NOT NULL DEFAULT 'none',
  trello_member_id VARCHAR(32) NULL,
  title VARCHAR(120) NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  must_change_password TINYINT(1) NOT NULL DEFAULT 1,
  last_login_at DATETIME NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(190) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'avklaring',
  contact_person VARCHAR(190) NULL,
  email VARCHAR(190) NULL,
  phone VARCHAR(60) NULL,
  services TEXT NULL,
  account_manager_id INT NULL,
  notes TEXT NULL,
  is_demo TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  FOREIGN KEY (account_manager_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_customers_status ON customers(status);

CREATE TABLE projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NULL,
  name VARCHAR(190) NOT NULL,
  manager_id INT NULL,
  start_date DATE NULL,
  due_date DATE NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'planlagt',
  description TEXT NULL,
  is_demo TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
  FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE project_members (
  project_id INT NOT NULL,
  user_id INT NOT NULL,
  PRIMARY KEY (project_id, user_id),
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Speil av Trello (Trello er kilden). Oppdateres ved synk.
CREATE TABLE trello_lists (
  list_id VARCHAR(32) NOT NULL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  pos DOUBLE NOT NULL DEFAULT 0,
  closed TINYINT(1) NOT NULL DEFAULT 0,
  status_key VARCHAR(20) NULL,
  status_set_manually TINYINT(1) NOT NULL DEFAULT 0,
  synced_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE trello_members (
  member_id VARCHAR(32) NOT NULL PRIMARY KEY,
  full_name VARCHAR(190) NOT NULL,
  username VARCHAR(190) NULL,
  on_board TINYINT(1) NOT NULL DEFAULT 1,
  synced_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE trello_cards (
  card_id VARCHAR(32) NOT NULL PRIMARY KEY,
  name VARCHAR(512) NOT NULL,
  description TEXT NULL,
  list_id VARCHAR(32) NOT NULL,
  member_ids VARCHAR(600) NOT NULL DEFAULT '',
  due_utc DATETIME NULL,
  due_complete TINYINT(1) NOT NULL DEFAULT 0,
  url VARCHAR(255) NOT NULL,
  closed TINYINT(1) NOT NULL DEFAULT 0,
  last_activity DATETIME NULL,
  synced_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_cards_list ON trello_cards(list_id);
CREATE INDEX idx_cards_due ON trello_cards(due_utc);

-- Kobling Trello-kort -> kunde/prosjekt (dashboardets egne data).
CREATE TABLE task_links (
  card_id VARCHAR(32) NOT NULL PRIMARY KEY,
  customer_id INT NULL,
  project_id INT NULL,
  source VARCHAR(20) NOT NULL DEFAULT 'manuell',
  linked_by INT NULL,
  linked_at DATETIME NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL,
  FOREIGN KEY (linked_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Én rad per delegering. uuid er idempotensnøkkelen som hindrer duplikatkort.
CREATE TABLE delegations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  uuid VARCHAR(36) NOT NULL UNIQUE,
  created_by INT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  customer_id INT NULL,
  project_id INT NULL,
  member_id VARCHAR(32) NOT NULL,
  list_id VARCHAR(32) NULL,
  due_utc DATETIME NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  card_id VARCHAR(32) NULL,
  card_url VARCHAR(255) NULL,
  member_confirmed TINYINT(1) NOT NULL DEFAULT 0,
  error TEXT NULL,
  attempts INT NOT NULL DEFAULT 0,
  idea_id INT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE invoices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  number VARCHAR(50) NOT NULL,
  company VARCHAR(20) NOT NULL DEFAULT 'royaltech',
  customer_id INT NOT NULL,
  amount_ore BIGINT NOT NULL,
  issued_date DATE NOT NULL,
  due_date DATE NOT NULL,
  paid_date DATE NULL,
  description TEXT NULL,
  is_demo TINYINT(1) NOT NULL DEFAULT 0,
  created_by INT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  UNIQUE (company, number),
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_invoices_due ON invoices(due_date);

-- Regel: inntekt registreres når betaling er mottatt. En betalt faktura har nøyaktig én inntektsrad (invoice_id er UNIQUE).
CREATE TABLE income (
  id INT AUTO_INCREMENT PRIMARY KEY,
  amount_ore BIGINT NOT NULL,
  date DATE NOT NULL,
  customer_id INT NULL,
  category VARCHAR(60) NOT NULL,
  description TEXT NULL,
  invoice_id INT NULL UNIQUE,
  invoice_ref VARCHAR(60) NULL,
  is_demo TINYINT(1) NOT NULL DEFAULT 0,
  created_by INT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
  FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_income_date ON income(date);

CREATE TABLE expenses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  amount_ore BIGINT NOT NULL,
  date DATE NOT NULL,
  category VARCHAR(60) NOT NULL,
  supplier VARCHAR(190) NULL,
  description TEXT NULL,
  customer_id INT NULL,
  project_id INT NULL,
  is_demo TINYINT(1) NOT NULL DEFAULT 0,
  created_by INT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_expenses_date ON expenses(date);

CREATE TABLE social_posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NULL,
  channel VARCHAR(40) NOT NULL,
  content TEXT NOT NULL,
  responsible_id INT NULL,
  planned_date DATE NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'planlagt',
  published_url VARCHAR(500) NULL,
  is_demo TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
  FOREIGN KEY (responsible_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE leads (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company VARCHAR(190) NOT NULL,
  contact_person VARCHAR(190) NULL,
  email VARCHAR(190) NULL,
  phone VARCHAR(60) NULL,
  source VARCHAR(80) NULL,
  responsible_id INT NULL,
  next_followup DATE NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'ny',
  notes TEXT NULL,
  customer_id INT NULL UNIQUE,
  is_demo TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  FOREIGN KEY (responsible_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE ideas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(190) NOT NULL,
  description TEXT NULL,
  category VARCHAR(60) NULL,
  responsible_id INT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'ny',
  created_by INT NULL,
  project_id INT NULL,
  card_id VARCHAR(32) NULL,
  is_demo TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  FOREIGN KEY (responsible_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE audit_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  user_name VARCHAR(120) NULL,
  action VARCHAR(60) NOT NULL,
  entity VARCHAR(40) NULL,
  entity_id VARCHAR(64) NULL,
  details TEXT NULL,
  ip VARCHAR(45) NULL,
  created_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_audit_created ON audit_log(created_at);

CREATE TABLE login_attempts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(190) NOT NULL,
  ip VARCHAR(45) NOT NULL,
  success TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_login_attempts ON login_attempts(created_at);

CREATE TABLE settings (
  skey VARCHAR(80) NOT NULL PRIMARY KEY,
  svalue TEXT NULL,
  updated_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
