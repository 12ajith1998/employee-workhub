# Employee WorkHub

A starter implementation of the Employee WorkHub system: **Spring Boot** (Java 17) backend +
**Angular 18** frontend + **PostgreSQL** schema, matching the module list and left-nav you specified.

Given the huge scope (50+ modules), this delivers a **fully working core** —
Auth (JWT), Employee, Department, Role/Permission (RBAC), Attendance, Leave —
plus the complete sidebar navigation shell and a database schema covering most modules
(Org, Attendance, Leave, Work/Projects/Tasks, Assets, Finance, Support, Communication, Audit).
Every other module in your list follows the exact same pattern (Entity → Repository → Service →
Controller → Angular service → Angular component), so you can copy the Employee or Leave module
as a template to add the rest quickly.

## 1. Database Setup (PostgreSQL)

You said you're using host `localhost`, db `ak`, user `ak`, password `ak`.

```bash
# Create the DB/user if not already created
psql -U postgres -c "CREATE USER ak WITH PASSWORD 'ak';"
psql -U postgres -c "CREATE DATABASE ak OWNER ak;"

# Run the scripts
cd sql
psql -h localhost -U ak -d ak -f 01_schema.sql
psql -h localhost -U ak -d ak -f 02_seed_data.sql
```

This creates all tables and seeds:
- Roles: `SUPER_ADMIN`, `HR_ADMIN`, `MANAGER`, `EMPLOYEE` (with permissions)
- A default admin login: **admin@workhub.com / Admin@123**
- Departments, leave types, shifts, sample holidays

> ⚠️ Change the seeded admin password immediately in a real deployment — it's a bcrypt hash
> for `Admin@123` for local dev convenience only.

## 2. Backend (Spring Boot)

```
backend/
├── pom.xml
└── src/main/java/com/workhub/
    ├── EmployeeWorkHubApplication.java
    ├── config/SecurityConfig.java
    ├── security/           # JWT filter, JwtService, UserDetailsService
    ├── entity/              # JPA entities
    ├── repository/          # Spring Data JPA repos
    ├── service/              # Business logic
    ├── controller/          # REST controllers
    ├── dto/                  # Request/response DTOs
    └── exception/            # Global exception handling
```

Configured in `src/main/resources/application.yml` to connect to `jdbc:postgresql://localhost:5432/ak`
with user/pass `ak`/`ak`. `ddl-auto: validate` is set — the SQL scripts are the source of truth for schema,
so run them **before** starting the app.

Run it:
```bash
cd backend
mvn spring-boot:run
```
API runs on **http://localhost:8080**, all endpoints under `/api/...`.

### Implemented endpoints
| Module | Endpoint |
|---|---|
| Auth | `POST /api/auth/login` |
| Employees | `GET/POST /api/employees`, `GET/PUT/DELETE /api/employees/{id}` |
| Departments | `GET/POST /api/departments`, `GET/PUT/DELETE /api/departments/{id}` |
| Attendance | `POST /api/attendance/check-in/{employeeId}`, `POST /api/attendance/check-out/{employeeId}`, `GET /api/attendance/employee/{employeeId}` |
| Leave | `POST /api/leave-requests`, `PUT /api/leave-requests/{id}/decide`, `GET /api/leave-requests/pending` |

All responses are wrapped as `{ success, message, data }`.
Every endpoint except `/api/auth/**` requires header `Authorization: Bearer <token>`.

### Adding a new module (e.g. Projects, Assets, Tickets)
The SQL tables already exist (see `01_schema.sql`). To wire up a module, follow the Leave module
as a template: 1 Entity, 1 Repository, 1 Service, 1 Controller, 1 DTO — usually under 150 lines total.

## 3. Frontend (Angular 18, standalone components)

```
frontend/
└── src/app/
    ├── app.routes.ts        # Route table
    ├── layout/               # Sidebar + topbar shell (matches your nav tree)
    ├── auth/login/            # Login page
    ├── core/
    │   ├── services/          # HttpClient wrappers per module
    │   ├── guards/auth.guard.ts
    │   ├── interceptors/auth.interceptor.ts  # attaches JWT, handles 401
    │   └── models/models.ts
    └── features/
        ├── dashboard/
        ├── employees/         # Full CRUD example
        ├── departments/       # Full CRUD example
        ├── attendance/        # Check-in/out + history
        └── leave/              # Apply + view leave requests
```

Run it:
```bash
cd frontend
npm install
npm start
```
App runs on **http://localhost:4200**, calls the API at `http://localhost:8080/api`
(see `src/environments/environment.ts`).

Login with `admin@workhub.com` / `Admin@123`.

### Sidebar
`layout.component.ts` renders your full suggested nav tree (Dashboard, Employee, Organization, Work,
Attendance, Leave, Learning, Assets, Finance, Support, Communication, Reports, Administration).
Items with a working backend are routed; the rest point at `/dashboard` as placeholders —
swap in `loadComponent` routes as you build each module, following the `employees` or `leave`
folder as a template.

## 4. Suggested next modules to build (in order of usual priority)
1. Roles & Permissions management UI (tables already exist)
2. Projects & Tasks
3. Timesheets & Daily Work Log
4. Payroll (basic)
5. Assets & Inventory
6. Help Desk / Ticketing
7. Announcements / Notice Board
8. Reports & Analytics (aggregation queries over existing tables)

Each maps directly onto tables already created in `01_schema.sql`.
