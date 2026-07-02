-- ================================================================
-- Employee WorkHub - Seed Data
-- Run after 01_schema.sql
-- ================================================================

-- Roles
INSERT INTO roles (name, description) VALUES
('SUPER_ADMIN', 'Full system access'),
('HR_ADMIN', 'HR management access'),
('MANAGER', 'Team / project manager'),
('EMPLOYEE', 'Standard employee');

-- Permissions (sample set across modules)
INSERT INTO permissions (name, module, description) VALUES
('EMPLOYEE_VIEW', 'EMPLOYEE', 'View employees'),
('EMPLOYEE_CREATE', 'EMPLOYEE', 'Create employees'),
('EMPLOYEE_EDIT', 'EMPLOYEE', 'Edit employees'),
('EMPLOYEE_DELETE', 'EMPLOYEE', 'Delete employees'),
('DEPARTMENT_MANAGE', 'DEPARTMENT', 'Manage departments'),
('ATTENDANCE_VIEW', 'ATTENDANCE', 'View attendance'),
('ATTENDANCE_MANAGE', 'ATTENDANCE', 'Manage attendance'),
('LEAVE_APPLY', 'LEAVE', 'Apply for leave'),
('LEAVE_APPROVE', 'LEAVE', 'Approve/reject leave'),
('PAYROLL_MANAGE', 'PAYROLL', 'Manage payroll'),
('PROJECT_MANAGE', 'PROJECT', 'Manage projects'),
('TASK_MANAGE', 'TASK', 'Manage tasks'),
('SYSTEM_ADMIN', 'ADMINISTRATION', 'Full system administration');

-- Role -> Permission mapping
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p WHERE r.name = 'SUPER_ADMIN';

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.name = 'HR_ADMIN' AND p.name IN
('EMPLOYEE_VIEW','EMPLOYEE_CREATE','EMPLOYEE_EDIT','DEPARTMENT_MANAGE',
 'ATTENDANCE_VIEW','ATTENDANCE_MANAGE','LEAVE_APPROVE','PAYROLL_MANAGE');

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.name = 'MANAGER' AND p.name IN
('EMPLOYEE_VIEW','ATTENDANCE_VIEW','LEAVE_APPROVE','PROJECT_MANAGE','TASK_MANAGE');

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.name = 'EMPLOYEE' AND p.name IN
('EMPLOYEE_VIEW','ATTENDANCE_VIEW','LEAVE_APPLY');

-- Departments
INSERT INTO departments (name, code) VALUES
('Engineering', 'ENG'),
('Human Resources', 'HR'),
('Finance', 'FIN'),
('Sales & Marketing', 'SALES');

-- Default Super Admin (password: Admin@123 -> BCrypt hash below)
-- Hash generated for 'Admin@123'
INSERT INTO employees
(employee_code, first_name, last_name, email, phone, password_hash, department_id, role_id, designation, date_of_joining, status)
VALUES
('EMP0001', 'System', 'Admin', 'admin@workhub.com', '9999999999',
 '$2a$10$7EqJtq98hPqEX7fNZaFWoOa5G5jFqoWlAZQnyHqR1L3EIRXTxbSJq',
 (SELECT id FROM departments WHERE code='ENG'),
 (SELECT id FROM roles WHERE name='SUPER_ADMIN'),
 'System Administrator', CURRENT_DATE, 'ACTIVE');

-- Leave types
INSERT INTO leave_types (name, max_days_per_year) VALUES
('Casual Leave', 12),
('Sick Leave', 10),
('Earned Leave', 15),
('Maternity Leave', 180),
('Paternity Leave', 15);

-- Shifts
INSERT INTO shifts (name, start_time, end_time) VALUES
('General Shift', '09:30:00', '18:30:00'),
('Morning Shift', '06:00:00', '14:00:00'),
('Night Shift', '22:00:00', '06:00:00');

-- Holidays (sample, 2026)
INSERT INTO holidays (name, holiday_date, type) VALUES
('New Year''s Day', '2026-01-01', 'NATIONAL'),
('Republic Day', '2026-01-26', 'NATIONAL'),
('Independence Day', '2026-08-15', 'NATIONAL'),
('Company Foundation Day', '2026-04-10', 'COMPANY');
