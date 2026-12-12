# Project Report

## Training Institute Course and Batch Management System

**Domain:** Education / Training  **Project type:** Full-stack Java development project
**Technologies:** Java 21, Spring Boot 3.5, Spring Data JPA (Hibernate 6.6), Bean Validation, Maven, MySQL 8, Angular 20, TypeScript, Bootstrap 5

---

## 1. Introduction

Training institutes run several courses at once, each delivered in batches with
a fixed number of seats and an assigned trainer. Coordinators enrol students,
manage waiting lists and monitor attendance. This project delivers a web-based
institute operations portal that centralises these tasks: a Spring Boot REST
API stores all data in MySQL, and an Angular single-page application gives
staff a modern, responsive interface.

## 2. Problem statement

Most small and medium institutes manage courses, trainers, students and batches
in spreadsheets. This causes:

- duplicate or inconsistent student and trainer records;
- over-booked batches because seat counts are maintained by hand;
- discontinued courses or unavailable trainers being scheduled by mistake;
- no reliable history of enrolments, withdrawals and attendance;
- no single view of institute activity for decision making.

## 3. Proposed solution

A centralised, database-backed application that:

- stores every record in a normalised MySQL schema with keys and constraints;
- enforces business rules (uniqueness, capacity, active status, date ranges, delete restrictions) in a transactional service layer;
- exposes the data through a documented REST API;
- presents dashboards, searchable lists, validated forms, batch rosters and an attendance screen in an Angular client.

## 4. Objectives

1. Maintain a course catalogue with codes, durations, fees and active status.
2. Maintain trainer and student records with validated contact information.
3. Schedule batches, allocate trainers and control capacity.
4. Enrol students without duplicates or over-booking, with waitlisting and withdrawal.
5. Track attendance percentage per enrolment.
6. Provide a live dashboard and per-batch summaries.
7. Deliver a professional, responsive user interface.

## 5. Scope

**In scope:** management of the five entities Course, Trainer, Student, Batch
and Enrolment; attendance percentage stored on Enrolment; dashboard and batch
reports; REST API; Angular UI; MySQL database; automated backend tests;
Postman collection; documentation.

**Out of scope:** learning management (course content), online examinations,
payment gateway, AI functionality, and authentication/authorisation.

## 6. Target users

| User | Main tasks |
|---|---|
| Institute coordinator | Schedules batches, allocates trainers, monitors capacity and the dashboard |
| Administrative staff | Registers students, enrols them, handles withdrawals and waitlists |
| Academic head / trainer lead | Reviews rosters and attendance |

## 7. Functional requirements

| ID | Requirement |
|---|---|
| FR-01 | Create, view, search, update, activate/deactivate and (when permitted) delete courses. |
| FR-02 | Create, view, search, update, activate/deactivate and (when permitted) delete trainers. |
| FR-03 | Register, view, search, update, change status and (when permitted) delete students. |
| FR-04 | Create, view, search/filter, update, cancel and (when permitted) delete batches, selecting course and trainer from lists. |
| FR-05 | Enrol students into batches with status Enrolled or Waitlisted; edit, withdraw and delete enrolments. |
| FR-06 | Reject duplicate active enrolments and ENROLLED requests into full batches (HTTP 409). |
| FR-07 | Show a batch roster with capacity, enrolled, available, waitlisted counts and attendance. |
| FR-08 | View and update attendance percentage (0–100) per enrolment, individually or in bulk. |
| FR-09 | Show a dashboard with live statistics, charts, upcoming batches and recent enrolments. |
| FR-10 | Return meaningful JSON error messages and show them in the UI. |

## 8. Non-functional requirements

| ID | Requirement | How it is met |
|---|---|---|
| NFR-01 | Data integrity | PK/FK/unique/NOT NULL/CHECK constraints; service-level validation; `@Transactional`; pessimistic lock on capacity checks |
| NFR-02 | Persistence | All data in MySQL; `ddl-auto=validate` never drops data |
| NFR-03 | Usability | Consistent layout, breadcrumbs, field-level messages, confirmation dialogs, toasts, empty and loading states |
| NFR-04 | Responsiveness | Bootstrap grid, collapsible sidebar, horizontally scrolling tables |
| NFR-05 | Maintainability | Layered backend, DTOs, standalone Angular components, typed models and services |
| NFR-06 | Performance | Server-side pagination and filtering; aggregated count queries; entity graphs to avoid N+1 queries on lists |
| NFR-07 | Security of configuration | Credentials from environment variables; no passwords in source; CORS limited to the frontend origin |
| NFR-08 | Testability | 45 automated backend tests; Postman collection with assertions |

## 9. Technology stack

| Layer | Technology |
|---|---|
| Backend | Java 21, Spring Boot 3.5.16 (Spring Web, Spring Data JPA, Validation), Hibernate ORM 6.6, Maven |
| Database | MySQL 8.0, InnoDB, MySQL Connector/J |
| Frontend | Angular 20.3 (standalone components, signals, new control flow), TypeScript 5.9, Angular Router, Reactive Forms, HttpClient, RxJS |
| Styling | Bootstrap 5.3, Bootstrap Icons, custom CSS theme (navy and purple) |
| Testing | JUnit 5, Spring Boot Test, MockMvc, Mockito, AssertJ, H2 (test profile only), Postman/Newman |
| Tools | IntelliJ IDEA / Eclipse / VS Code, MySQL Workbench, Postman, Git |

## 10. System architecture

```mermaid
flowchart TB
    subgraph Client["Browser – Angular SPA (port 4200)"]
        L[Layout: sidebar, header, toasts, dialogs]
        F[Feature pages: dashboard, courses, trainers,<br/>students, batches, enrolments, attendance]
        SV[Services: CourseService, TrainerService, StudentService,<br/>BatchService, EnrolmentService, DashboardService]
        I[HTTP error interceptor]
        L --- F --> SV --> I
    end
    subgraph Server["Spring Boot REST API (port 8080)"]
        CT[Controllers /api/**]
        SE[Services – business rules, @Transactional]
        RP[Repositories – JpaRepository + Specifications]
        EH[GlobalExceptionHandler]
        CF[CorsConfig]
        CT --> SE --> RP
        CT -.-> EH
    end
    DB[(MySQL 8<br/>training_institute_db)]
    I -->|JSON over HTTP| CT
    RP -->|Hibernate / JDBC| DB
```

**Request flow example (enrol a student):** the Angular `EnrolmentFormComponent`
validates the form and calls `EnrolmentService.create()`, which sends
`POST /api/enrolments`. `EnrolmentController` validates the DTO with Bean
Validation and calls `EnrolmentService.create()` in the backend, which locks
the batch row, checks the rules and saves the `Enrolment` entity through
`EnrolmentRepository`. The response DTO (or an `ApiError`) is returned as JSON
and the UI shows a toast or an error message.

## 11. Database design

Database `training_institute_db`, engine InnoDB, character set utf8mb4.

| Table | Primary key | Unique keys | Foreign keys | Check constraints |
|---|---|---|---|---|
| `courses` | `course_id` | `course_code` | – | `duration_hours > 0`, `fee >= 0` |
| `trainers` | `trainer_id` | `trainer_code`, `email` | – | – |
| `students` | `student_id` | `student_code`, `email` | – | status in (ACTIVE, INACTIVE, GRADUATED, SUSPENDED) |
| `batches` | `batch_id` | `batch_code` | `course_id → courses`, `trainer_id → trainers` | `start_date <= end_date`, `capacity > 0`, mode and status values |
| `enrolments` | `enrolment_id` | – | `student_id → students`, `batch_id → batches` | status values, `attendance_percentage BETWEEN 0 AND 100` |

Data types: `BIGINT AUTO_INCREMENT` identifiers, `VARCHAR` for codes, names,
emails and enumerations, `DATE` for dates, `DECIMAL(10,2)` for fees,
`DECIMAL(5,2)` for attendance and `BOOLEAN` for active flags. All foreign keys
use `ON DELETE RESTRICT ON UPDATE CASCADE`.

## 12. ER diagram

```mermaid
erDiagram
    COURSES ||--o{ BATCHES : "is offered as"
    TRAINERS ||--o{ BATCHES : "conducts"
    BATCHES ||--o{ ENROLMENTS : "contains"
    STUDENTS ||--o{ ENROLMENTS : "has"

    COURSES {
        BIGINT course_id PK
        VARCHAR course_code UK
        VARCHAR title
        VARCHAR category
        INT duration_hours
        DECIMAL fee
        VARCHAR description
        BOOLEAN active
    }
    TRAINERS {
        BIGINT trainer_id PK
        VARCHAR trainer_code UK
        VARCHAR full_name
        VARCHAR email UK
        VARCHAR phone
        VARCHAR expertise
        BOOLEAN active
    }
    STUDENTS {
        BIGINT student_id PK
        VARCHAR student_code UK
        VARCHAR full_name
        VARCHAR email UK
        VARCHAR phone
        VARCHAR qualification
        DATE registration_date
        VARCHAR status
    }
    BATCHES {
        BIGINT batch_id PK
        VARCHAR batch_code UK
        BIGINT course_id FK
        BIGINT trainer_id FK
        DATE start_date
        DATE end_date
        VARCHAR mode
        INT capacity
        VARCHAR status
    }
    ENROLMENTS {
        BIGINT enrolment_id PK
        BIGINT student_id FK
        BIGINT batch_id FK
        DATE enrolment_date
        VARCHAR status
        DECIMAL attendance_percentage
        VARCHAR remarks
    }
```

A detailed version with sizes and constraints is in `database/er-diagram.md`.

## 13. Entity relationships

| JPA mapping | Meaning |
|---|---|
| `Course @OneToMany(mappedBy="course") List<Batch>` / `Batch @ManyToOne Course` | One course has many batches |
| `Trainer @OneToMany(mappedBy="trainer") List<Batch>` / `Batch @ManyToOne Trainer` | One trainer conducts many batches |
| `Student @OneToMany(mappedBy="student") List<Enrolment>` / `Enrolment @ManyToOne Student` | One student has many enrolments |
| `Batch @OneToMany(mappedBy="batch") List<Enrolment>` / `Enrolment @ManyToOne Batch` | One batch has many enrolments |

Many-to-one sides are `LAZY` and mapped with `@JoinColumn(nullable = false)`.
Enumerations use `@Enumerated(EnumType.STRING)`. No cascade-delete is
configured, matching the RESTRICT rules in the database. Entities are never
returned directly: services convert them to DTO records, which prevents
infinite JSON recursion between bidirectional relationships.

## 14. CRUD operations

| Entity | Create | Read | Update | Delete / alternative |
|---|---|---|---|---|
| Course | `POST /api/courses` | list (search, active, category, paging), by id | `PUT`, `PATCH /status` | `DELETE` if no batches, otherwise deactivate |
| Trainer | `POST /api/trainers` | list (search, active), by id | `PUT`, `PATCH /status` | `DELETE` if no batches, otherwise deactivate |
| Student | `POST /api/students` | list (search, status), by id | `PUT`, `PATCH /status` | `DELETE` if no enrolments, otherwise INACTIVE |
| Batch | `POST /api/batches` | list (search, status, mode, course, trainer), by id, roster, summary, attendance | `PUT`, `PATCH /cancel`, `PUT /attendance` | `DELETE` if no enrolments, otherwise cancel |
| Enrolment | `POST /api/enrolments` | list (search, status, batch, student), by id | `PUT`, `PATCH /withdraw`, `PATCH /attendance` | `DELETE` (withdraw preferred to keep history) |

## 15. Business logic

**Validation (Bean Validation on DTOs + service checks)**

- Course: unique code, mandatory title (3–150 chars), positive duration, non-negative fee with at most two decimals.
- Trainer: unique code and email, mandatory name, valid email, phone of 10–15 digits.
- Student: unique code and email, mandatory name, valid email and phone, valid status, registration date not in the future.
- Batch: unique code; course and trainer must exist (404) and be active (409); start ≤ end (400); capacity 1–500; capacity cannot drop below the enrolled count (409).
- Enrolment: student and batch must exist (404); batch must be SCHEDULED or RUNNING (cancelled → 409); student must be ACTIVE; one active enrolment per student per batch; attendance 0–100; enrolment date not in the future and not after the batch end date.

**Capacity algorithm (`EnrolmentService.create`)**

1. Load the batch with a `PESSIMISTIC_WRITE` lock (404 if missing).
2. Load the student (404 if missing).
3. Check the batch accepts enrolments and the student is active.
4. Reject a duplicate ENROLLED/WAITLISTED enrolment for the same student and batch (409).
5. If the requested status is ENROLLED, count ENROLLED enrolments of the batch.
6. If the count has reached the capacity, reject with 409 and a message suggesting the waitlist.
7. Otherwise save the enrolment. An explicit WAITLISTED request skips steps 5–6 and does not use a seat.

**Withdrawal:** the status changes to WITHDRAWN; because available seats are
always computed as `capacity − ENROLLED count`, the seat is released
immediately and every summary reflects it.

**Transactions:** every write operation runs in a `@Transactional` service
method; read operations use `@Transactional(readOnly = true)`.

## 16. API design

RESTful resources under `/api`, JSON bodies, plural nouns, standard verbs.
Collections are paginated with `page`, `size` (max 500) and `sort`
(`field,asc|desc`) and return
`{ content, page, size, totalElements, totalPages, first, last }`.

| Status | Used for |
|---|---|
| 200 OK | Successful GET, PUT, PATCH |
| 201 Created | Successful POST (with `Location` header) |
| 204 No Content | Successful DELETE |
| 400 Bad Request | Bean Validation failures (`fieldErrors`), invalid dates, malformed JSON, invalid enum values |
| 404 Not Found | Unknown ids or endpoints |
| 409 Conflict | Duplicates, full batch, inactive course/trainer/student, cancelled batch, delete restrictions |
| 500 Internal Server Error | Unexpected errors (logged, generic message returned) |

All errors share the `ApiError` format
`{ timestamp, status, error, message, path, fieldErrors }` produced by the
`@RestControllerAdvice` `GlobalExceptionHandler`. The full endpoint list is in
the README and in the Postman collection.

## 17. Frontend design

- **Visual design:** navy gradient sidebar, purple gradient accents and buttons, white cards on a light grey background, rounded corners, soft shadows, Plus Jakarta Sans typography, colour-coded status badges, progress meters for seats and attendance.
- **Layout:** `ShellComponent` with `SidebarComponent` (grouped navigation), `HeaderComponent` (section title, date, user chip) and the routed content area; the sidebar becomes an off-canvas menu on small screens.
- **Reusable components:** page header with breadcrumbs, table card (loading/error/empty states), pagination, status and active badges, field error messages, stat cards, donut and bar charts (pure SVG/CSS), meter, confirmation dialog, toast container, and a `PagedListBase` class providing debounced search, filters and paging.
- **Pages:** dashboard; course, trainer, student, batch and enrolment list/detail/form pages; batch roster; attendance overview; 404 page. All routes are lazy-loaded standalone components.
- **Forms:** Reactive Forms with required, email, phone, code pattern, length, positive/integer, min/max, decimal places, not-in-future and start/end date-range validators. Submit buttons are disabled while the form is invalid; backend `fieldErrors` are mapped back onto the matching controls.
- **Data access:** typed models and one service per resource using `HttpClient`; the API base URL lives in `environment.ts`. An HTTP interceptor converts failures into readable messages (including "cannot reach the server").

## 18. Backend implementation

| Package | Contents |
|---|---|
| `entity` | `Course`, `Trainer`, `Student`, `Batch`, `Enrolment`, enums `StudentStatus`, `BatchMode`, `BatchStatus`, `EnrolmentStatus` |
| `repository` | `JpaRepository` + `JpaSpecificationExecutor` interfaces, derived queries, `@EntityGraph` fetches, aggregated count queries, a locking query |
| `service` | `CourseService`, `TrainerService`, `StudentService`, `BatchService`, `EnrolmentService`, `DashboardService` |
| `controller` | One `@RestController` per resource plus `DashboardController` |
| `dto` | Java records for requests (with validation annotations) and responses, `PageResponse` |
| `exception` | `ResourceNotFoundException`, `ConflictException`, `BadRequestException`, `ApiError`, `GlobalExceptionHandler` |
| `config` | `CorsConfig` (origins from configuration), `PaginationUtils` |

Configuration is in `application.properties` with environment-variable
placeholders for the datasource; `ddl-auto=validate` and `open-in-view=false`.

## 19. Testing scenarios

Automated tests (JUnit 5): 38 MockMvc integration tests across six classes
and 5 Mockito unit tests of the capacity logic, covering creation of all
entities, duplicate enrolment, full batch, waitlist, withdrawal and
re-enrolment, attendance validation, invalid dates and numbers, invalid
email/phone/status, inactive references, cancelled batches and all delete
restrictions. 41 functional and 15 UI scenarios are listed in `docs/TESTING.md`,
and the Postman collection contains 49 requests with assertions.

## 20. Expected results

- Valid operations return 200/201/204 and the data is persisted in MySQL and visible after a browser refresh or backend restart.
- Invalid input returns 400 with field-level messages shown next to the form fields.
- Business-rule violations return 409 with a clear message shown in the UI (for example the full-batch message with a one-click waitlist option).
- The dashboard, batch roster and attendance pages always reflect current database values.

Recorded results of the automated runs are in `docs/TESTING.md`, section 3.

## 21. Conclusion

The project delivers a complete, connected full-stack application: a MySQL
schema with enforced integrity, a layered Spring Boot API implementing all
required business rules, and a professional Angular interface covering every
administrative workflow from course catalogue to attendance. It replaces
error-prone spreadsheets with a single, validated source of truth for
institute operations.

## 22. Future enhancements

- Role-based login for coordinators, staff and trainers (Spring Security).
- Automatic promotion of the first waitlisted student when a seat becomes free.
- Session-level attendance (per class date) and attendance reports.
- Export of rosters and reports to PDF/Excel.
- Email/SMS notifications for enrolment confirmations and batch changes.
- Trainer schedule clash detection when allocating batches.
- Fee and invoice tracking (without an online payment gateway).
- Docker Compose setup and CI pipeline.
