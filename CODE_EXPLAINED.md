# Code Explained — Employee WorkHub

This document walks through **every class and file** in the backend and frontend, what it does,
and how it connects to the rest of the app. Read it top-to-bottom once, and the whole codebase's
request flow will make sense: **Angular component → Angular service → HTTP → Spring controller →
Spring service → repository → PostgreSQL**, and back.

---

## PART 1 — BACKEND (Spring Boot)

### 1.1 Entry point

**`EmployeeWorkHubApplication.java`**
The `main()` method that boots Spring. `@SpringBootApplication` auto-configures the whole app
(web server, JPA, security) and scans everything under `com.workhub` for components. You run the
whole backend by running this one class (or `mvn spring-boot:run`).

### 1.2 `entity/` — the database tables as Java objects

Each class here is a JPA `@Entity`, meaning Hibernate maps it 1:1 to a table from `01_schema.sql`.
`@Getter`/`@Setter` are Lombok annotations that auto-generate getters/setters at compile time, so
you don't hand-write boilerplate.

- **`Department.java`** → maps to `departments` table. Has a self-referencing `parentDepartment`
  (a department can belong to a parent department, for org hierarchy).
- **`Role.java`** → maps to `roles`. Holds a `Set<Permission>` via `@ManyToMany` — this is how
  RBAC works: a Role has many Permissions, loaded eagerly so security checks always have them.
- **`Permission.java`** → maps to `permissions` (e.g. `EMPLOYEE_CREATE`). Just a name + module tag.
- **`Employee.java`** → the central entity. Maps to `employees`. Has `@ManyToOne` links to
  `Department`, `Role`, and even to itself (`manager`, for the reporting hierarchy). Stores
  `passwordHash` (never the raw password).
- **`Shift.java`** → maps to `shifts` (start/end time for a work shift).
- **`Attendance.java`** → maps to `attendance`. One row per employee per day, with `checkIn`/
  `checkOut` timestamps and a `status` (PRESENT, LATE, etc).
- **`LeaveType.java`** → maps to `leave_types` (Casual Leave, Sick Leave, etc, with a yearly cap).
- **`LeaveRequest.java`** → maps to `leave_requests`. Links an `Employee` to a `LeaveType`, a date
  range, and a `status` (PENDING/APPROVED/REJECTED) plus who approved it.

> Only these 8 entities are implemented as Java classes. The other ~20 tables in `01_schema.sql`
> (projects, tasks, assets, payroll, tickets, etc.) exist in the database already — you'd add a
> matching entity class for each following this exact same pattern when you build that module.

### 1.3 `repository/` — database access (no SQL hand-written)

Each interface extends Spring Data's `JpaRepository<Entity, IdType>`, which gives you `findAll()`,
`findById()`, `save()`, `delete()` etc. for free — no implementation code needed, Spring generates
it at runtime. You only add methods for custom queries:

- **`DepartmentRepository`** — adds `existsByCode(code)` (Spring auto-builds the SQL from the
  method name).
- **`RoleRepository`** — adds `findByName(name)`, used at login to know which role a user has.
- **`PermissionRepository`** — plain CRUD, no extra methods needed yet.
- **`EmployeeRepository`** — adds `findByEmail` (used for login lookups), `existsByEmail` /
  `existsByEmployeeCode` (used for validation before creating a new employee), and a custom
  `@Query` for `search(q)` that does a case-insensitive `LIKE` match across name/email/code —
  this powers the search box on the Employee List screen.
- **`AttendanceRepository`** — `findByEmployeeIdAndWorkDate` (checks "did this person already
  check in today?"), `findByEmployeeIdOrderByWorkDateDesc` (attendance history), `findByWorkDate`
  (today's attendance for everyone, for a manager's view).
- **`ShiftRepository`**, **`LeaveTypeRepository`** — plain CRUD.
- **`LeaveRequestRepository`** — `findByEmployeeIdOrderByAppliedAtDesc` (an employee's own leave
  history), `findByStatus("PENDING")` (the approvals queue a manager sees).

### 1.4 `dto/` — the shapes of data sent over the API

DTOs (Data Transfer Objects) exist so the API never accidentally exposes internal entity details
(like a password hash) and so the JSON shape is exactly what the frontend wants (flat, no deep
nested objects).

- **`LoginRequest`** — `{ email, password }`, with `@NotBlank`/`@Email` validation annotations that
  Spring checks automatically before your controller code even runs.
- **`LoginResponse`** — `{ token, email, fullName, role }`, returned after a successful login.
- **`EmployeeDto`** — a flattened view of `Employee`: instead of a nested `Department` object, it's
  just `departmentId` + `departmentName`. This is what the Angular Employee screen reads/writes.
- **`LeaveRequestDto`** — same idea, flattened `LeaveRequest`.
- **`AttendanceDto`** — same idea, flattened `Attendance`.
- **`ApiResponse<T>`** — a generic wrapper `{ success, message, data }` that every single endpoint
  returns, so the frontend has one consistent shape to parse regardless of which endpoint it called.
  `ApiResponse.ok(data)` / `ApiResponse.error(message)` are convenience static builders.

### 1.5 `security/` — how JWT authentication works end-to-end

This is the trickiest part of the backend, so here's the full flow:

1. **`EmployeeUserDetails.java`** — wraps an `Employee` so Spring Security can understand it.
   Implements `UserDetails`, translating `employee.getRole()` and its permissions into Spring's
   `GrantedAuthority` list (e.g. `ROLE_HR_ADMIN`, `EMPLOYEE_CREATE`). `isEnabled()`/
   `isAccountNonLocked()` return `false` if the employee's status isn't `ACTIVE` — so a terminated
   employee can't log in even with the right password.

2. **`EmployeeUserDetailsService.java`** — implements Spring's `UserDetailsService`. Given an
   email, it looks up the `Employee` via `EmployeeRepository` and wraps it in the class above.
   Spring calls this automatically whenever it needs to verify who a user is.

3. **`JwtService.java`** — does the actual token math:
   - `generateToken(userDetails)` — builds a signed JWT string containing the user's email as the
     "subject", an issue time, and an expiry (24h, from `application.yml`).
   - `extractUsername(token)` — decodes a token to get the email back out.
   - `isTokenValid(token, userDetails)` — checks the token's email matches and it hasn't expired.
   - All tokens are signed with the secret key in `application.yml` (`app.jwt.secret`) — **you must
     change this to a real random secret before deploying**.

4. **`JwtAuthFilter.java`** — a servlet filter that runs on *every* incoming request. It looks for
   an `Authorization: Bearer <token>` header. If found and valid, it tells Spring Security "this
   request is authenticated as this user" by populating `SecurityContextHolder`. If there's no
   token or it's invalid, the request just continues unauthenticated (and gets rejected later by
   `SecurityConfig` if the endpoint requires auth).

### 1.6 `config/SecurityConfig.java` — wiring security together

This is the master switch for security rules:
- Registers `BCryptPasswordEncoder` — passwords are always hashed with bcrypt, never stored plain.
- Registers `DaoAuthenticationProvider` — tells Spring "use `EmployeeUserDetailsService` +
  `BCryptPasswordEncoder` to check logins."
- `corsConfigurationSource()` — allows the Angular dev server (`http://localhost:4200`) to call
  this API from the browser (otherwise the browser blocks cross-origin requests).
- `securityFilterChain()` — the actual rulebook:
  - `/api/auth/**` is open to everyone (you need to be able to log in without already being
    logged in).
  - Every other `/api/**` request must be authenticated (have a valid JWT).
  - Sessions are `STATELESS` — no server-side session storage; the JWT itself carries identity on
    every request.
  - `JwtAuthFilter` is inserted into the filter chain **before** Spring's normal login filter, so
    JWT auth happens first.

### 1.7 `service/` — the business logic

Controllers stay thin; all real logic lives here.

- **`AuthService.java`** — `login()` hands the email/password to Spring's `AuthenticationManager`
  (which internally uses `EmployeeUserDetailsService` + bcrypt to verify credentials — throwing
  `BadCredentialsException` if wrong). On success, it loads the `Employee`, generates a JWT via
  `JwtService`, and returns a `LoginResponse`.

- **`EmployeeService.java`** — the CRUD brain for employees:
  - `getAll()` / `search(q)` / `getById(id)` — reads, converting entities to `EmployeeDto` via the
    private `toDto()` helper.
  - `create(dto)` — checks email/employee-code aren't already taken (throws `BadRequestException`
    if so), builds a new `Employee`, hashes the password (defaulting to `Welcome@123` if none
    given), and saves it.
  - `update(id, dto)` — loads the existing employee, re-applies fields from the DTO, saves.
  - `delete(id)` — **soft delete**: instead of actually removing the row, it just sets
    `status = "TERMINATED"`. This preserves history (attendance, leave, payroll records still
    reference this employee).
  - `applyDto()` — shared helper that copies DTO fields onto the entity, resolving
    `departmentId`/`roleId`/`managerId` into actual entity references (throwing
    `ResourceNotFoundException` if any ID doesn't exist).

- **`DepartmentService.java`** — simple CRUD, with a check that a new department's `code` isn't
  already used.

- **`AttendanceService.java`** — implements check-in/check-out logic:
  - `checkIn(employeeId)` — finds or creates today's attendance row; throws `BadRequestException`
    if already checked in today (prevents double check-in).
  - `checkOut(employeeId)` — finds today's row (must exist — you can't check out without checking
    in first) and stamps the check-out time.
  - `history(employeeId)` / `byDate(date)` — read paths.

- **`LeaveService.java`** — leave workflow:
  - `apply(dto)` — validates `endDate` isn't before `startDate`, resolves the employee and leave
    type, creates a `PENDING` request.
  - `decide(requestId, approverId, approve)` — a manager/HR action: flips status to
    `APPROVED`/`REJECTED`, records who approved it and when. Throws if the request was already
    decided (can't approve twice).
  - `byEmployee(id)` / `pending()` — read paths (an employee's own history vs. the manager's queue
    of everything awaiting a decision).

### 1.8 `controller/` — the actual HTTP endpoints

Controllers are deliberately thin — they just translate HTTP requests into service calls and wrap
the result in `ApiResponse`. No business logic here on purpose.

- **`AuthController`** — `POST /api/auth/login`.
- **`EmployeeController`** — `GET /api/employees` (with optional `?q=` search), `GET/PUT/DELETE
  /api/employees/{id}`, `POST /api/employees`.
- **`DepartmentController`** — same CRUD shape for departments.
- **`AttendanceController`** — `POST /api/attendance/check-in/{employeeId}`,
  `POST /api/attendance/check-out/{employeeId}`, `GET /api/attendance/employee/{employeeId}`,
  `GET /api/attendance/date/{date}`.
- **`LeaveController`** — `POST /api/leave-requests` (apply), `PUT /api/leave-requests/{id}/decide`
  (approve/reject, via `?approverId=&approve=`), `GET /api/leave-requests/employee/{id}`,
  `GET /api/leave-requests/pending`.

### 1.9 `exception/` — turning errors into clean JSON instead of stack traces

- **`ResourceNotFoundException`** / **`BadRequestException`** — plain custom exceptions your
  service code throws when something's wrong (e.g. "Department not found").
- **`GlobalExceptionHandler.java`** — `@RestControllerAdvice` means this class intercepts
  exceptions thrown *anywhere* in any controller, and converts them into a proper HTTP response:
  - `ResourceNotFoundException` → 404 with `{success:false, message:"..."}`
  - `BadRequestException` → 400
  - `BadCredentialsException` (wrong password) → 401
  - `MethodArgumentNotValidException` (a `@Valid` DTO failed validation, e.g. missing email) → 400
    with the specific field error
  - Anything else unexpected → 500, with the exception message
  Without this class, any error would crash back to the client as a raw, ugly stack trace.

### 1.10 Configuration files

- **`pom.xml`** — Maven's dependency list: Spring Web, Spring Data JPA, Spring Security,
  validation, the PostgreSQL driver, Lombok, and the JJWT library (for JWT creation/parsing).
- **`application.yml`** — runtime config: DB connection (`localhost:5432/ak`, user/pass `ak`/`ak`),
  JPA set to `ddl-auto: validate` (meaning Hibernate checks the schema matches the entities but
  never auto-creates/alters tables — the SQL scripts are the single source of truth), and the JWT
  secret/expiry.

---

## PART 2 — FRONTEND (Angular 18, standalone components)

Angular 18 here uses **standalone components** (no `NgModule` files) — each component declares its
own `imports: [...]` directly, which is the modern, simpler Angular style.

### 2.1 Bootstrap

- **`main.ts`** — the actual entry point; calls `bootstrapApplication(AppComponent, appConfig)` to
  start the whole app.
- **`app.config.ts`** — application-wide providers: the router (`provideRouter(routes)`) and the
  HTTP client with the `authInterceptor` attached (`provideHttpClient(withInterceptors([...]))`).
- **`app.component.ts`** — the absolute root component. It's just a `<router-outlet>` — everything
  else renders inside it based on the current route.
- **`app.routes.ts`** — the route table:
  - `/login` → `LoginComponent` (public).
  - `/` (and children) → wrapped in `LayoutComponent` (the sidebar shell), protected by
    `authGuard`. Children (`dashboard`, `employees`, `departments`, `attendance`, `leave`) are
    **lazy-loaded** via `loadComponent()` — meaning each feature's JS is only downloaded when the
    user navigates there, keeping the initial load fast.
  - Any unknown path (`**`) redirects to `/`.

### 2.2 `core/` — shared infrastructure used across all features

- **`models/models.ts`** — plain TypeScript interfaces mirroring the backend DTOs
  (`Employee`, `Department`, `AttendanceRecord`, `LeaveRequest`, `ApiResponse<T>`,
  `LoginResponse`). Also `NavItem`, used only for the sidebar tree structure. These give you
  autocomplete and compile-time type checking when working with API data.

- **`services/auth.service.ts`** — talks to `/api/auth/login`. On success, stores the JWT and user
  info in `localStorage` (so a page refresh doesn't log you out). `isLoggedIn()` just checks if a
  token exists; `logout()` clears storage.

- **`services/employee.service.ts`**, **`department.service.ts`**, **`attendance.service.ts`**,
  **`leave.service.ts`** — thin `HttpClient` wrappers, one per backend module. Each method maps
  1:1 to a backend endpoint (e.g. `EmployeeService.getAll(q)` → `GET /api/employees?q=...`).
  Components never call `HttpClient` directly — they always go through one of these, keeping API
  URLs in one place.

- **`guards/auth.guard.ts`** — a `CanActivateFn` checked before entering any protected route. If
  `AuthService.isLoggedIn()` is false, it redirects to `/login` and blocks the navigation.

- **`interceptors/auth.interceptor.ts`** — runs on *every* outgoing HTTP request. It reads the
  stored JWT and adds it as an `Authorization: Bearer <token>` header automatically — so individual
  services never have to think about auth headers. It also globally catches `401 Unauthorized`
  responses (e.g. an expired token) and force-logs the user out back to `/login`.

### 2.3 `auth/login/` — the login screen

- **`login.component.ts`** — a simple form-bound component: two-way binds `email`/`password` via
  `ngModel`, calls `AuthService.login()` on submit, shows a loading state and any error message,
  and navigates to `/dashboard` on success.
- **`login.component.html`** / **`.css`** — the visual form and a full-screen gradient background.

### 2.4 `layout/layout.component.*` — the app shell (sidebar + topbar)

This is the component every protected page renders inside of.

- **`navItems`** — a hardcoded array of `NavItem` objects that mirrors your originally-requested
  menu tree exactly (Dashboard, Employee, Organization, Work, Attendance, Leave, Learning, Assets,
  Finance, Support, Communication, Reports, Administration). Items with a real backend module
  point at their route (`/employees`, `/departments`, `/attendance`, `/leave`); the rest currently
  point at `/dashboard` as a placeholder until you build them.
- **`toggle(item)`** — expands/collapses a nav group with children.
- **`sidebarOpen`** — lets the whole sidebar collapse to icon-only width (via the hamburger button
  in the topbar).
- **`currentUser`** — reads the logged-in user from `AuthService` to show their name/role in the
  topbar.
- **`logout()`** — clears the session and redirects to `/login`.
- The `.html` template loops over `navItems` with `*ngFor`, using `routerLinkActive="active"` so
  Angular automatically highlights whichever nav item matches the current URL.

### 2.5 `features/` — one folder per module, self-contained

Each feature component is standalone — imports exactly what it needs (`CommonModule` for `*ngIf`/
`*ngFor`, `FormsModule` for `ngModel`), injects its service, and manages its own local state. This
is the template to copy for every new module you add.

- **`dashboard/dashboard.component.ts`** — static placeholder cards (KPIs). No backend call yet —
  a natural next step is wiring these numbers to real report endpoints.

- **`employees/employee-list.component.ts`** (+ `.html` + `.css`) — the most complete example:
  - Loads employees (`loadEmployees()`) and departments (for the dropdown) on init.
  - `searchTerm` + `loadEmployees()` on Enter — calls the backend search endpoint.
  - `openAddForm()` / `editEmployee()` — opens the same modal form, either empty or pre-filled.
  - `save()` — decides create vs. update based on whether `form.id` is set, calls the right service
    method, closes the modal and reloads the list on success, or shows the backend's error message.
  - `remove()` — calls delete (which the backend treats as a soft-delete/deactivate) after a
    confirm dialog.
  - The `.html` has a table plus a modal `<form>` overlay — the same UI pattern used in
    `department-list.component.ts` too.

- **`departments/department-list.component.ts`** — same CRUD pattern as Employees, but simpler
  (only `name` + `code`), and written inline (template/styles in the same file, no separate
  `.html`/`.css`) to show the more compact single-file component style Angular also supports.

- **`attendance/attendance.component.ts`** — two buttons (Check In / Check Out) that call
  `AttendanceService`, plus a table of the employee's history. `employeeId = 1` is hardcoded with a
  `TODO` comment — the real next step is adding a `/api/employees/me` endpoint so this pulls the
  logged-in user's own ID instead of a hardcoded placeholder.

- **`leave/leave.component.ts`** — a table of pending leave requests plus a modal form to submit a
  new request. Like Attendance, `employeeId`/`leaveTypeId` are entered as raw numbers for now —
  in a real build these would be dropdowns populated from `/api/employees` and a new
  `/api/leave-types` endpoint.

### 2.6 Root-level config files

- **`package.json`** — npm dependencies: Angular 18 packages, RxJS (used for all the `Observable`-
  based service calls), TypeScript.
- **`angular.json`** — the Angular CLI's build configuration: where `index.html`/`main.ts` are,
  output directory, dev vs. prod build settings.
- **`tsconfig.json`** / **`tsconfig.app.json`** — TypeScript compiler settings (strict mode is on,
  which is why every model has explicit types).
- **`environments/environment.ts`** — `apiUrl: 'http://localhost:8080/api'`, the single place the
  backend's base URL is configured. `environment.prod.ts` is the same for a production build —
  update it before deploying anywhere else.
- **`index.html`** — the one HTML page the whole app renders into (`<app-root>`).
- **`styles.css`** — global resets (box-sizing, font, background) shared by every component.

---

## Request flow, start to finish (worked example: logging in and adding an employee)

1. Browser loads `index.html` → Angular boots via `main.ts` → shows `LoginComponent` (guard
   redirects `/` to `/login` since no token exists yet).
2. User submits the form → `LoginComponent.submit()` → `AuthService.login()` →
   `POST http://localhost:8080/api/auth/login`.
3. Spring's `AuthController.login()` → `AuthService.login()` → Spring's `AuthenticationManager`
   calls `EmployeeUserDetailsService.loadUserByUsername(email)` → `EmployeeRepository.findByEmail`
   → bcrypt compares the password → on success, `JwtService.generateToken()` builds a JWT →
   returned as `ApiResponse<LoginResponse>`.
4. Angular's `AuthService` stores the token in `localStorage` → navigates to `/dashboard`.
5. `authGuard` now passes (`isLoggedIn()` is true) → `LayoutComponent` renders with the sidebar →
   `DashboardComponent` loads inside it.
6. User clicks "Employee" → "+ Add Employee" → fills the modal → `EmployeeListComponent.save()` →
   `EmployeeService.create()` → `POST /api/employees` — but this time `authInterceptor` automatically
   attaches `Authorization: Bearer <token>` to the request.
7. On the backend, `JwtAuthFilter` validates that token first → `SecurityConfig` confirms the route
   requires auth and lets it through → `EmployeeController.create()` → `EmployeeService.create()`
   validates uniqueness, hashes the password, saves via `EmployeeRepository` → returns the new
   employee as `ApiResponse<EmployeeDto>`.
8. Angular re-fetches the list (`loadEmployees()`) and the table updates.

That loop — **component → service → interceptor adds JWT → controller → service → repository →
Postgres → back up the same chain** — is the exact pattern every other module (Projects, Assets,
Payroll, etc.) will follow once you build them out.
