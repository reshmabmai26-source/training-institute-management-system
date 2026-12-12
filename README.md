# Training Institute Course and Batch Management System

A full-stack institute operations portal for managing **courses, trainers,
students, batches, enrolments and attendance**. It replaces spreadsheet-based
administration with a single application backed by a MySQL database.

- **Backend:** Java 21, Spring Boot 3.5, Spring Web, Spring Data JPA / Hibernate, Bean Validation, Maven
- **Frontend:** Angular 20 (standalone components), TypeScript, Router, Reactive Forms, HttpClient, Bootstrap 5, custom CSS
- **Database:** MySQL 8 (InnoDB)

---

## 1. Introduction

Training institutes run many batches of many courses in parallel. Coordinators
must know which trainer runs which batch, how many seats are left, which
students are waitlisted and whether attendance is on track. This project
provides that information in one place, through a REST API and a responsive
web interface.

## 2. Problem statement

Spreadsheet-based administration leads to duplicate student records, batches
that are over-booked, trainers or discontinued courses assigned to new
batches by mistake, lost enrolment history and no reliable overview of
capacity or attendance.

## 3. Proposed solution

A centralised web application with:

- a relational MySQL database with primary keys, foreign keys, unique and check constraints;
- a layered Spring Boot REST API that enforces every business rule (capacity, duplicates, active status, date ranges, delete restrictions);
- an Angular single-page application that talks to the API over HTTP and gives coordinators dashboards, forms, rosters and attendance screens.

## 4. Objectives

1. Maintain the course catalogue, trainer records and student records.
2. Schedule batches and allocate trainers.
3. Enrol students while preventing duplicates and over-booking, with waitlisting.
4. Track enrolment status and attendance percentage.
5. Provide a live dashboard and batch-level reports.

## 5. Scope

In scope: classroom training administration for the five entities Course,
Trainer, Student, Batch and Enrolment, including attendance tracking stored on
the enrolment.

Out of scope (by design): LMS content, online examinations, payment gateways,
AI features, and authentication/authorisation modules.

## 6. Target users

Institute coordinators, administrative staff and academic heads.

## 7. Technology stack

| Layer | Technology | Version used |
|---|---|---|
| Language | Java | 21 |
| Framework | Spring Boot (Web, Data JPA, Validation) | 3.5.16 |
| ORM | Hibernate ORM | 6.6 |
| Build | Maven | 3.9+ |
| DB driver | MySQL Connector/J | 9.x (managed by Spring Boot) |
| Database | MySQL (InnoDB) | 8.0 |
| Frontend | Angular / TypeScript | 20.3 / 5.9 |
| UI | Bootstrap + Bootstrap Icons + custom CSS | 5.3 / 1.13 |
| Runtime | Node.js | 20.19+ or 22.12+ |
| Testing | JUnit 5, Spring Boot Test, MockMvc, Mockito, H2 (tests only) | via Spring Boot |
| API testing | Postman collection | v2.1 |

## 8. System architecture

```mermaid
flowchart LR
    U[Coordinator<br/>browser] -->|HTTP :4200| A[Angular SPA<br/>components, services,<br/>reactive forms]
    A -->|REST / JSON<br/>HttpClient :8080/api| C[Spring Boot<br/>Controllers]
    C --> S["Services<br/>business rules,<br/>@Transactional"]
    S --> R[Repositories<br/>Spring Data JPA]
    R -->|JDBC / Hibernate| D[(MySQL 8<br/>training_institute_db)]
    C -. errors .-> E["GlobalExceptionHandler<br/>@RestControllerAdvice"]
```

The backend follows a layered architecture: `controller` → `service` →
`repository` → `entity`, with `dto` records for requests and responses (no
entity is serialised directly, which avoids JSON recursion), `exception` for
centralised error handling, and `config` for CORS and pagination helpers.

## 9. Project structure

```
training-institute-management-system/
├── backend/                         Spring Boot REST API
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/traininginstitute/
│       │   ├── controller/          Course, Trainer, Student, Batch, Enrolment, Dashboard controllers
│       │   ├── service/             Business logic and validation rules
│       │   ├── repository/          JpaRepository interfaces
│       │   ├── entity/              5 JPA entities + enums
│       │   ├── dto/                 Request/response records
│       │   ├── exception/           ApiError, custom exceptions, GlobalExceptionHandler
│       │   └── config/              CORS, pagination utilities
│       ├── main/resources/application.properties
│       └── test/                    JUnit 5 + MockMvc + Mockito tests (H2 test profile)
├── frontend/                        Angular application
│   ├── angular.json, package.json
│   └── src/app/
│       ├── core/                    models, services, interceptors, validators
│       ├── shared/                  reusable components and pipes
│       ├── layout/                  shell, sidebar, header
│       └── features/                dashboard, courses, trainers, students, batches, enrolments, attendance
├── database/
│   ├── schema.sql                   Creates the database and 5 tables
│   ├── sample-data.sql              Realistic sample records
│   └── er-diagram.md                Mermaid ER diagram
├── postman/Training-Institute-Management.postman_collection.json
├── docs/
│   ├── PROJECT_REPORT.md
│   └── TESTING.md
├── screenshots/README.md            Checklist of the 8 screenshots to capture
├── .env.example
└── .gitignore
```

## 10. Prerequisites

- JDK 21 (`java -version`)
- Maven 3.9+ (`mvn -version`) – or use your IDE's bundled Maven
- MySQL Server 8.0 and MySQL Workbench
- Node.js 20.19+ or 22.12+ and npm (`node -v`)
- Postman (optional, for API testing)

## 11. Database setup

1. Start MySQL 8 and open MySQL Workbench (or the `mysql` command line) as an administrator (for example `root`).
2. Open and execute **`database/schema.sql`**. It creates `training_institute_db` and the five tables.
   *Warning: it drops existing tables of that database, so run it only for a fresh setup.*
3. Open and execute **`database/sample-data.sql`** to insert sample courses, trainers, students, batches and enrolments.
   Dates are relative to the current date, so the dashboard always shows running, upcoming and completed batches.
4. Create an application user (choose your own password; never commit it):

```sql
CREATE USER 'tims_user'@'localhost' IDENTIFIED BY 'choose_a_strong_password';
GRANT ALL PRIVILEGES ON training_institute_db.* TO 'tims_user'@'localhost';
FLUSH PRIVILEGES;
```

From a terminal the same scripts can be run with:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/sample-data.sql
```

## 12. MySQL configuration (environment variables)

`backend/src/main/resources/application.properties` reads credentials from
environment variables; no password is stored in the project.

| Variable | Default | Purpose |
|---|---|---|
| `DB_URL` | `jdbc:mysql://localhost:3306/training_institute_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC` | JDBC URL |
| `DB_USERNAME` | `tims_user` | MySQL user |
| `DB_PASSWORD` | *(empty)* | MySQL password |
| `SERVER_PORT` | `8080` | API port |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:4200` | Allowed frontend origin(s), comma separated |

`spring.jpa.hibernate.ddl-auto=validate` is used: Hibernate checks that the
tables created by `schema.sql` match the entities and never drops or alters
data, so all records survive application restarts.

See `.env.example` for a template. Spring Boot does not load `.env` files by
itself, so set the variables in your shell or IDE run configuration
(IntelliJ IDEA: *Run → Edit Configurations → Environment variables*; Eclipse:
*Run Configurations → Environment*; VS Code: `env` in `launch.json`).

## 13. Backend setup and run

**macOS / Linux (bash):**

```bash
cd backend
export DB_USERNAME=tims_user
export DB_PASSWORD='your_password'
mvn spring-boot:run
```

**Windows (PowerShell):**

```powershell
cd backend
$env:DB_USERNAME="tims_user"
$env:DB_PASSWORD="your_password"
mvn spring-boot:run
```

Alternatively build and run the JAR:

```bash
cd backend
mvn clean package
java -jar target/training-institute-management-1.0.0.jar
```

The API is then available at **http://localhost:8080/api** (try
http://localhost:8080/api/dashboard/summary in a browser).

## 14. Frontend setup and run

```bash
cd frontend
npm install
npm start            # same as: npx ng serve --port 4200
```

Open **http://localhost:4200**. The API URL is configured in
`frontend/src/environments/environment.ts` (production) and
`environment.development.ts` (used by `ng serve`).

Production build:

```bash
cd frontend
npm run build        # output: frontend/dist/frontend
```

## 15. Running the complete system

1. Start MySQL and make sure the database was created (section 11).
2. Start the backend (section 13) and wait for `Started TrainingInstituteApplication`.
3. Start the frontend (section 14) and open http://localhost:4200.
4. All data you create, update or delete in the UI is written to MySQL and is still there after refreshing the browser or restarting the backend.

## 16. Implemented modules

| Module | Features |
|---|---|
| Dashboard | 9 live statistics cards, enrolment overview donut chart, batch status bar chart, upcoming batches, recent enrolments, quick actions |
| Courses | List, search, filter by status, details (with batches), add, edit, delete when permitted, activate/deactivate |
| Trainers | List, search, filter, details (with assigned batches), add, edit, delete when permitted, activate/deactivate |
| Students | List, search, filter by status, details (with enrolment history), register, edit, delete when permitted, status update |
| Batches | List, search, filter by course/status/mode, create/edit with course and trainer dropdowns from the API, cancel, delete when permitted |
| Enrolments | List, search, filter by batch and status, details, add, edit, withdraw, delete; live seat availability and "batch full" message with one-click waitlisting |
| Batch roster | Batch information, course, trainer, dates, capacity, enrolled, available seats, waitlisted, completed, withdrawn, occupancy, average attendance, student roster |
| Attendance | Batch selector, attendance per student with status, inline editing (0–100 validated), per-row save and bulk save |
| Shared UI | Sidebar, top header, breadcrumbs, status badges, loading indicators, error alerts with retry, empty states, confirmation dialogs, toast notifications, pagination |

## 17. API endpoint summary

Base URL: `http://localhost:8080/api`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/courses?search=&active=&category=&page=&size=&sort=` | Paginated course list |
| GET | `/courses/{id}` | Course by id |
| POST | `/courses` | Create course (201) |
| PUT | `/courses/{id}` | Update course |
| PATCH | `/courses/{id}/status` | Activate/deactivate `{ "active": false }` |
| DELETE | `/courses/{id}` | Delete (204; 409 if the course has batches) |
| GET | `/trainers?search=&active=&page=&size=&sort=` | Paginated trainer list |
| GET / POST / PUT / DELETE | `/trainers`, `/trainers/{id}` | Trainer CRUD (DELETE 409 if trainer has batches) |
| PATCH | `/trainers/{id}/status` | Activate/deactivate |
| GET | `/students?search=&status=&page=&size=&sort=` | Paginated student list |
| GET / POST / PUT / DELETE | `/students`, `/students/{id}` | Student CRUD (DELETE 409 if student has enrolments) |
| PATCH | `/students/{id}/status` | Update status `{ "status": "INACTIVE" }` |
| GET | `/batches?search=&status=&mode=&courseId=&trainerId=&page=&size=&sort=` | Paginated batch list with seat counts |
| GET / POST / PUT / DELETE | `/batches`, `/batches/{id}` | Batch CRUD (DELETE 409 if batch has enrolments) |
| PATCH | `/batches/{id}/cancel` | Cancel a batch |
| GET | `/batches/{id}/roster` | All enrolments of a batch |
| GET | `/batches/{id}/summary` | Capacity and attendance summary |
| GET | `/batches/{id}/attendance` | Attendance records (enrolled and completed students) |
| PUT | `/batches/{id}/attendance` | Bulk attendance update `{ "entries": [{ "enrolmentId": 5, "attendancePercentage": 90 }] }` |
| GET | `/enrolments?search=&status=&batchId=&studentId=&page=&size=&sort=` | Paginated enrolment list |
| GET / POST / PUT / DELETE | `/enrolments`, `/enrolments/{id}` | Enrolment CRUD |
| PATCH | `/enrolments/{id}/withdraw` | Withdraw (frees the seat) |
| PATCH | `/enrolments/{id}/attendance` | Update attendance `{ "attendancePercentage": 87.5 }` |
| GET | `/dashboard/summary` | Dashboard statistics |

Status codes: 200, 201 (with `Location` header), 204, 400 (validation, with
`fieldErrors`), 404, 409 (duplicates, capacity, business rules, delete
restrictions), 500. Example error body:

```json
{
  "timestamp": "2026-12-11T18:16:09.531",
  "status": 409,
  "error": "Conflict",
  "message": "Batch 'ANG-2026-03' is full (3/3 seats taken). Choose another batch or add the student as WAITLISTED.",
  "path": "/api/enrolments"
}
```

## 18. Key business rules

- Codes (course, trainer, student, batch) and trainer/student emails are unique (409 on duplicates). Codes are stored in upper case.
- Course duration must be positive and the fee cannot be negative.
- Only **active** courses and **active** trainers can be assigned to a new batch (or newly assigned when editing a batch).
- A batch's start date cannot be after its end date; capacity must be greater than zero and cannot be reduced below the number of enrolled students.
- Only **SCHEDULED** or **RUNNING** batches accept enrolments; cancelled batches reject them. Only **ACTIVE** students can be enrolled.
- One active (ENROLLED or WAITLISTED) enrolment per student per batch.
- Capacity: an ENROLLED request is rejected with 409 when the number of ENROLLED students equals the capacity; an explicit WAITLISTED request is accepted without using a seat. The batch row is locked (`PESSIMISTIC_WRITE`) during the check so concurrent requests cannot over-book.
- Withdrawing sets the status to WITHDRAWN, which immediately frees the seat.
- Attendance must be between 0 and 100 (two decimals). Enrolment and registration dates cannot be in the future; an enrolment date cannot be after the batch end date.
- Delete restrictions: courses/trainers with batches, students with enrolments and batches with enrolments cannot be deleted (409). Use deactivate, status INACTIVE or cancel instead.

## 19. Testing

**Backend automated tests** (JUnit 5, Spring Boot Test, MockMvc, Mockito):

```bash
cd backend
mvn test
```

The tests use the `test` profile (`src/test/resources/application-test.properties`)
with an in-memory H2 database in MySQL mode, so they run without a MySQL
server. The application itself always uses MySQL.

**Postman:** import `postman/Training-Institute-Management.postman_collection.json`,
start the backend with fresh sample data, and run the collection (Collection
Runner). The `baseUrl` collection variable defaults to `http://localhost:8080/api`.
From the command line: `npx newman run postman/Training-Institute-Management.postman_collection.json`.

**Manual test scenarios:** see `docs/TESTING.md`.

## 20. Troubleshooting

| Symptom | Fix |
|---|---|
| `Access denied for user` on backend start | Check `DB_USERNAME` / `DB_PASSWORD` and that the user has privileges on `training_institute_db`. |
| `Unknown database 'training_institute_db'` | Run `database/schema.sql` first. |
| `Schema-validation: missing table [...]` | The schema was not created or is outdated; re-run `database/schema.sql` (and `sample-data.sql`). |
| `Public Key Retrieval is not allowed` | Keep `allowPublicKeyRetrieval=true` in `DB_URL` (local development only). |
| Port 8080 or 4200 already in use | Set `SERVER_PORT=8081` (and update `apiBaseUrl` in the Angular environment files) or run `npx ng serve --port 4300` (and add that origin to `CORS_ALLOWED_ORIGINS`). |
| UI shows "Cannot reach the server" | Start the backend and check `apiBaseUrl` in `frontend/src/environments/`. |
| Browser console shows a CORS error | Make sure the frontend origin is listed in `CORS_ALLOWED_ORIGINS`. |
| `npm install` fails | Use Node.js 20.19+ or 22.12+, delete `node_modules` and `package-lock.json` only as a last resort, then retry. |
| Postman requests return 409 on a second run | Some requests depend on sample data; re-run `schema.sql` and `sample-data.sql` to reset. |

## 21. Documentation

- `docs/PROJECT_REPORT.md` – full project report (requirements, design, ER diagram, architecture, API, testing)
- `docs/TESTING.md` – test scenarios and recorded automated results
- `database/er-diagram.md` – ER diagram and relationship table
- `screenshots/README.md` – checklist of screenshots to capture
