-- ────────────────────────────────────────────────
--  Ignitz Solutions DB Setup — run this in MySQL
--  before starting the server
-- ────────────────────────────────────────────────

-- 1. Use your database
USE ignitz_db;

-- 2. Create employees table (skip if it already exists)
CREATE TABLE IF NOT EXISTS employees (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL,
  email       VARCHAR(150)  NOT NULL UNIQUE,
  phone       VARCHAR(20),
  department  VARCHAR(100),
  position    VARCHAR(100),
  salary      DECIMAL(10,2),
  join_date   DATE,
  status      ENUM('Active','Inactive','On Leave') DEFAULT 'Active',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create users table (staff login accounts — HR, Admin, etc.)
CREATE TABLE IF NOT EXISTS users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     VARCHAR(50)   NOT NULL UNIQUE,   -- the login username, e.g. "hr_admin"
  password    VARCHAR(255)  NOT NULL,          -- stored as a bcrypt HASH, never plain text
  full_name   VARCHAR(100),
  role        ENUM('Admin','HR','Viewer') DEFAULT 'HR',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. (Optional) Sample employee data to see it working right away
INSERT IGNORE INTO employees (name, email, phone, department, position, salary, join_date, status) VALUES
('Aarav Mehta',    'aarav@ignitz.com',   '+91 98765 00001', 'Engineering',  'Senior Developer',  85000, '2022-03-15', 'Active'),
('Priya Sharma',   'priya@ignitz.com',   '+91 98765 00002', 'Design',       'UI/UX Designer',    72000, '2021-07-01', 'Active'),
('Rahul Verma',    'rahul@ignitz.com',   '+91 98765 00003', 'Sales',        'Sales Manager',     68000, '2020-11-20', 'Active'),
('Sneha Patel',    'sneha@ignitz.com',   '+91 98765 00004', 'HR',           'HR Executive',      55000, '2023-01-10', 'Active'),
('Kiran Reddy',    'kiran@ignitz.com',   '+91 98765 00005', 'Engineering',  'DevOps Engineer',   90000, '2019-05-30', 'Active'),
('Meera Nair',     'meera@ignitz.com',   '+91 98765 00006', 'Marketing',    'Content Strategist',60000, '2022-09-01', 'On Leave'),
('Vikram Singh',   'vikram@ignitz.com',  '+91 98765 00007', 'Finance',      'Accountant',        62000, '2021-03-22', 'Inactive');

-- NOTE: Staff login accounts (users table) are NOT created here because
-- passwords must be hashed by Node.js, not typed in plain text.
-- Run "node createUser.js" after setup (see instructions) to add staff logins.
