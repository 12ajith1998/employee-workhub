-- ================================================================
-- Employee WorkHub - Core Schema
-- DB: ak  | Run as: psql -h localhost -U ak -d ak -f 01_schema.sql
-- ================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ---------------------------------------------------------------
-- ORGANIZATION
-- ---------------------------------------------------------------
CREATE TABLE departments (
    id                  BIGSERIAL PRIMARY KEY,
    name                VARCHAR(150) NOT NULL,
    code                VARCHAR(30) UNIQUE,
    parent_department_id BIGINT REFERENCES departments(id),
    created_at          TIMESTAMP NOT NULL DEFAULT now(),
    updated_at          TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE roles (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at  TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE permissions (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL UNIQUE,   -- e.g. EMPLOYEE_CREATE
    module      VARCHAR(100) NOT NULL,          -- e.g. EMPLOYEE
    description VARCHAR(255)
);

CREATE TABLE role_permissions (
    role_id       BIGINT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permission_id BIGINT NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- ---------------------------------------------------------------
-- EMPLOYEE
-- ---------------------------------------------------------------
CREATE TABLE employees (
    id               BIGSERIAL PRIMARY KEY,
    employee_code    VARCHAR(30) UNIQUE NOT NULL,
    first_name       VARCHAR(100) NOT NULL,
    last_name        VARCHAR(100) NOT NULL,
    email            VARCHAR(150) UNIQUE NOT NULL,
    phone            VARCHAR(20),
    password_hash    VARCHAR(255) NOT NULL,
    department_id    BIGINT REFERENCES departments(id),
    role_id          BIGINT REFERENCES roles(id),
    manager_id       BIGINT REFERENCES employees(id),
    designation      VARCHAR(100),
    date_of_joining  DATE,
    status           VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, INACTIVE, TERMINATED
    profile_image_url VARCHAR(500),
    created_at       TIMESTAMP NOT NULL DEFAULT now(),
    updated_at       TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE teams (
    id             BIGSERIAL PRIMARY KEY,
    name           VARCHAR(150) NOT NULL,
    department_id  BIGINT REFERENCES departments(id),
    manager_id     BIGINT REFERENCES employees(id),
    created_at     TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE team_members (
    team_id     BIGINT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    employee_id BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    PRIMARY KEY (team_id, employee_id)
);

-- ---------------------------------------------------------------
-- ATTENDANCE / SHIFTS / HOLIDAYS
-- ---------------------------------------------------------------
CREATE TABLE shifts (
    id         BIGSERIAL PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    start_time TIME NOT NULL,
    end_time   TIME NOT NULL
);

CREATE TABLE employee_shifts (
    id          BIGSERIAL PRIMARY KEY,
    employee_id BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    shift_id    BIGINT NOT NULL REFERENCES shifts(id),
    effective_from DATE NOT NULL,
    effective_to   DATE
);

CREATE TABLE attendance (
    id          BIGSERIAL PRIMARY KEY,
    employee_id BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    work_date   DATE NOT NULL,
    check_in    TIMESTAMP,
    check_out   TIMESTAMP,
    status      VARCHAR(20) NOT NULL DEFAULT 'PRESENT', -- PRESENT, ABSENT, LATE, HALF_DAY, WFH
    shift_id    BIGINT REFERENCES shifts(id),
    remarks     VARCHAR(255),
    UNIQUE (employee_id, work_date)
);

CREATE TABLE holidays (
    id     BIGSERIAL PRIMARY KEY,
    name   VARCHAR(150) NOT NULL,
    holiday_date DATE NOT NULL,
    type   VARCHAR(30) DEFAULT 'NATIONAL' -- NATIONAL, COMPANY
);

-- ---------------------------------------------------------------
-- LEAVE
-- ---------------------------------------------------------------
CREATE TABLE leave_types (
    id                 BIGSERIAL PRIMARY KEY,
    name               VARCHAR(100) NOT NULL UNIQUE,
    max_days_per_year  INT NOT NULL DEFAULT 0
);

CREATE TABLE leave_balances (
    id            BIGSERIAL PRIMARY KEY,
    employee_id   BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    leave_type_id BIGINT NOT NULL REFERENCES leave_types(id),
    year          INT NOT NULL,
    total_days    NUMERIC(5,1) NOT NULL DEFAULT 0,
    used_days     NUMERIC(5,1) NOT NULL DEFAULT 0,
    UNIQUE (employee_id, leave_type_id, year)
);

CREATE TABLE leave_requests (
    id            BIGSERIAL PRIMARY KEY,
    employee_id   BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    leave_type_id BIGINT NOT NULL REFERENCES leave_types(id),
    start_date    DATE NOT NULL,
    end_date      DATE NOT NULL,
    reason        VARCHAR(500),
    status        VARCHAR(20) NOT NULL DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED, CANCELLED
    approved_by   BIGINT REFERENCES employees(id),
    applied_at    TIMESTAMP NOT NULL DEFAULT now(),
    decided_at    TIMESTAMP
);

-- ---------------------------------------------------------------
-- WORK: DAILY LOG / TIMESHEET / PROJECT / TASK / GOALS
-- ---------------------------------------------------------------
CREATE TABLE projects (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(200) NOT NULL,
    description TEXT,
    start_date  DATE,
    end_date    DATE,
    status      VARCHAR(20) DEFAULT 'ACTIVE', -- ACTIVE, COMPLETED, ON_HOLD
    manager_id  BIGINT REFERENCES employees(id),
    created_at  TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE tasks (
    id           BIGSERIAL PRIMARY KEY,
    project_id   BIGINT REFERENCES projects(id) ON DELETE CASCADE,
    title        VARCHAR(200) NOT NULL,
    description  TEXT,
    assigned_to  BIGINT REFERENCES employees(id),
    status       VARCHAR(20) DEFAULT 'TODO', -- TODO, IN_PROGRESS, REVIEW, DONE
    priority     VARCHAR(20) DEFAULT 'MEDIUM', -- LOW, MEDIUM, HIGH, URGENT
    due_date     DATE,
    created_at   TIMESTAMP NOT NULL DEFAULT now(),
    updated_at   TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE daily_work_logs (
    id          BIGSERIAL PRIMARY KEY,
    employee_id BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    log_date    DATE NOT NULL,
    task_id     BIGINT REFERENCES tasks(id),
    description TEXT NOT NULL,
    hours_spent NUMERIC(4,2),
    status      VARCHAR(20) DEFAULT 'SUBMITTED', -- SUBMITTED, APPROVED, REJECTED
    approved_by BIGINT REFERENCES employees(id),
    created_at  TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE timesheets (
    id           BIGSERIAL PRIMARY KEY,
    employee_id  BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    project_id   BIGINT REFERENCES projects(id),
    task_id      BIGINT REFERENCES tasks(id),
    work_date    DATE NOT NULL,
    hours        NUMERIC(4,2) NOT NULL,
    billable     BOOLEAN DEFAULT TRUE,
    status       VARCHAR(20) DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED
    created_at   TIMESTAMP NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------
-- ASSETS / INVENTORY
-- ---------------------------------------------------------------
CREATE TABLE assets (
    id            BIGSERIAL PRIMARY KEY,
    asset_code    VARCHAR(50) UNIQUE NOT NULL,
    name          VARCHAR(150) NOT NULL,
    category      VARCHAR(100), -- LAPTOP, MONITOR, ACCESSORY, etc
    purchase_date DATE,
    status        VARCHAR(20) DEFAULT 'AVAILABLE' -- AVAILABLE, ASSIGNED, RETIRED, MAINTENANCE
);

CREATE TABLE asset_assignments (
    id          BIGSERIAL PRIMARY KEY,
    asset_id    BIGINT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
    employee_id BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP NOT NULL DEFAULT now(),
    returned_at TIMESTAMP
);

-- ---------------------------------------------------------------
-- FINANCE: PAYROLL / EXPENSES / REIMBURSEMENT / TRAVEL
-- ---------------------------------------------------------------
CREATE TABLE payroll (
    id            BIGSERIAL PRIMARY KEY,
    employee_id   BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    pay_month     INT NOT NULL,
    pay_year      INT NOT NULL,
    basic_salary  NUMERIC(12,2) NOT NULL DEFAULT 0,
    deductions    NUMERIC(12,2) NOT NULL DEFAULT 0,
    net_salary    NUMERIC(12,2) NOT NULL DEFAULT 0,
    generated_at  TIMESTAMP NOT NULL DEFAULT now(),
    UNIQUE (employee_id, pay_month, pay_year)
);

CREATE TABLE expenses (
    id           BIGSERIAL PRIMARY KEY,
    employee_id  BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    category     VARCHAR(100),
    amount       NUMERIC(12,2) NOT NULL,
    expense_date DATE NOT NULL,
    description  VARCHAR(500),
    status       VARCHAR(20) DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED, REIMBURSED
    created_at   TIMESTAMP NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------
-- SUPPORT: HELP DESK / VISITORS
-- ---------------------------------------------------------------
CREATE TABLE tickets (
    id           BIGSERIAL PRIMARY KEY,
    raised_by    BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    subject      VARCHAR(200) NOT NULL,
    description  TEXT,
    category     VARCHAR(100),
    priority     VARCHAR(20) DEFAULT 'MEDIUM',
    status       VARCHAR(20) DEFAULT 'OPEN', -- OPEN, IN_PROGRESS, RESOLVED, CLOSED
    assigned_to  BIGINT REFERENCES employees(id),
    created_at   TIMESTAMP NOT NULL DEFAULT now(),
    resolved_at  TIMESTAMP
);

CREATE TABLE visitors (
    id           BIGSERIAL PRIMARY KEY,
    full_name    VARCHAR(150) NOT NULL,
    phone        VARCHAR(20),
    host_employee_id BIGINT REFERENCES employees(id),
    purpose      VARCHAR(255),
    check_in     TIMESTAMP NOT NULL DEFAULT now(),
    check_out    TIMESTAMP
);

-- ---------------------------------------------------------------
-- COMMUNICATION
-- ---------------------------------------------------------------
CREATE TABLE announcements (
    id          BIGSERIAL PRIMARY KEY,
    title       VARCHAR(200) NOT NULL,
    content     TEXT NOT NULL,
    type        VARCHAR(30) DEFAULT 'GENERAL', -- GENERAL, NOTICE, NEWS
    created_by  BIGINT REFERENCES employees(id),
    created_at  TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE notifications (
    id          BIGSERIAL PRIMARY KEY,
    employee_id BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    title       VARCHAR(200) NOT NULL,
    message     VARCHAR(500),
    is_read     BOOLEAN DEFAULT FALSE,
    created_at  TIMESTAMP NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------
-- AUDIT
-- ---------------------------------------------------------------
CREATE TABLE audit_logs (
    id          BIGSERIAL PRIMARY KEY,
    employee_id BIGINT REFERENCES employees(id),
    action      VARCHAR(50) NOT NULL,   -- CREATE, UPDATE, DELETE, LOGIN
    entity      VARCHAR(100) NOT NULL,  -- EMPLOYEE, LEAVE_REQUEST, ...
    entity_id   BIGINT,
    details     TEXT,
    created_at  TIMESTAMP NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------
-- INDEXES
-- ---------------------------------------------------------------
CREATE INDEX idx_employees_department ON employees(department_id);
CREATE INDEX idx_employees_manager ON employees(manager_id);
CREATE INDEX idx_attendance_employee_date ON attendance(employee_id, work_date);
CREATE INDEX idx_leave_requests_employee ON leave_requests(employee_id);
CREATE INDEX idx_tasks_assigned_to ON tasks(assigned_to);
CREATE INDEX idx_timesheets_employee_date ON timesheets(employee_id, work_date);
CREATE INDEX idx_notifications_employee ON notifications(employee_id, is_read);
