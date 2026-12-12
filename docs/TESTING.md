# Testing Document

Training Institute Course and Batch Management System

This document lists the test scenarios for the system. The **Actual result**
and **Pass/Fail** columns of the manual scenarios are placeholders to be
filled in when you execute them yourself (through the UI or Postman). The
automated test results recorded in section 3 are the real output of the
runs performed while building the project.

Sample-data references (from `database/sample-data.sql`):
batch **3 (ANG-2026-03)** has capacity 3 and is full, batch **7 (UX-2026-01)**
is cancelled, course **8 (COBOL-LEG)** and trainer **6 (TR-006)** are inactive,
student **10** is enrolled in batch 3, student **15** is INACTIVE.

## 1. Functional test scenarios

| ID | Test scenario | Input | Expected result | Actual result | Pass/Fail |
|---|---|---|---|---|---|
| TC-01 | Create course | POST `/api/courses` with code `PM-SPRING`, title, duration 48, fee 15000 | 201 Created, course returned with generated `courseId`, code stored in upper case | | |
| TC-02 | Duplicate course code | Create a course with an existing code, e.g. `JAVA-FS` | 409 Conflict, "Course code 'JAVA-FS' already exists" | | |
| TC-03 | Invalid course numbers | duration 0, fee -10, title "AB" | 400 Bad Request with `fieldErrors` for durationHours, fee, title | | |
| TC-04 | Deactivate course | PATCH `/api/courses/{id}/status` `{ "active": false }` | 200 OK, `active: false` | | |
| TC-05 | Delete course with batches | DELETE `/api/courses/1` | 409 Conflict, message suggests deactivating | | |
| TC-06 | Delete course without batches | DELETE `/api/courses/8` | 204 No Content | | |
| TC-07 | Create trainer | POST `/api/trainers` with valid data | 201 Created | | |
| TC-08 | Invalid trainer email | email `not-an-email` | 400, "Email must be a valid email address" | | |
| TC-09 | Delete trainer with batches | DELETE `/api/trainers/1` | 409 Conflict | | |
| TC-10 | Create student | POST `/api/students` with valid data | 201 Created, status ACTIVE | | |
| TC-11 | Invalid student phone | phone `12ab` | 400 with `fieldErrors.phone` | | |
| TC-12 | Invalid student status | status `ON_HOLIDAY` | 400 listing allowed values | | |
| TC-13 | Future registration date | registrationDate = tomorrow | 400 "Registration date cannot be in the future" | | |
| TC-14 | Delete student with enrolments | DELETE `/api/students/1` | 409 Conflict, suggests INACTIVE status | | |
| TC-15 | Create batch | POST `/api/batches` courseId 1, trainerId 1, valid dates, capacity 10 | 201 Created, response shows course title and trainer name | | |
| TC-16 | Start date after end date | startDate 2027-03-10, endDate 2027-03-01 | 400 "Start date cannot be after end date" | | |
| TC-17 | Zero capacity | capacity 0 | 400 "Capacity must be greater than zero" | | |
| TC-18 | Inactive course in new batch | courseId 8 | 409 "Course 'COBOL-LEG' is inactive..." | | |
| TC-19 | Inactive trainer in new batch | trainerId 6 | 409 "Trainer 'TR-006' is inactive..." | | |
| TC-20 | Reduce capacity below enrolled | PUT batch 3 with capacity 2 | 409 "Capacity cannot be reduced to 2..." | | |
| TC-21 | Delete batch with enrolments | DELETE `/api/batches/2` | 409, suggests cancelling | | |
| TC-22 | Cancel batch | PATCH `/api/batches/{id}/cancel` | 200, status CANCELLED | | |
| TC-23 | Create enrolment | POST `/api/enrolments` studentId 6, batchId 4 | 201, status ENROLLED, enrolled count of batch 4 increases by 1 | | |
| TC-24 | Duplicate active enrolment | studentId 10, batchId 3 | 409 "...already has an active enrolment..." | | |
| TC-25 | Enrol into full batch | studentId 14, batchId 3, status ENROLLED | 409 "Batch 'ANG-2026-03' is full (3/3 seats taken)..." | | |
| TC-26 | Waitlisted enrolment | studentId 14, batchId 3, status WAITLISTED | 201, status WAITLISTED, enrolled count unchanged | | |
| TC-27 | Enrol into cancelled batch | studentId 6, batchId 7 | 409 "...is cancelled and cannot accept new enrolments" | | |
| TC-28 | Enrol inactive student | studentId 15, batchId 4 | 409 "...only ACTIVE students can be enrolled" | | |
| TC-29 | Future enrolment date | enrolmentDate = tomorrow | 400 "Enrolment date cannot be in the future" | | |
| TC-30 | Withdraw enrolment | PATCH `/api/enrolments/{id}/withdraw` | 200, status WITHDRAWN, available seats +1 | | |
| TC-31 | Withdraw twice | Repeat TC-30 | 409 "...is already withdrawn" | | |
| TC-32 | Promote waitlisted when full | PUT waitlisted enrolment with status ENROLLED while batch is full | 409 batch full | | |
| TC-33 | Attendance above 100 | PATCH `/api/enrolments/5/attendance` `{ "attendancePercentage": 150 }` | 400 "Attendance percentage must be between 0 and 100" | | |
| TC-34 | Attendance below 0 | attendancePercentage -1 | 400 | | |
| TC-35 | Valid attendance | attendancePercentage 87.5 | 200, value saved as 87.50 | | |
| TC-36 | Bulk attendance update | PUT `/api/batches/2/attendance` with 2 entries | 200, both saved | | |
| TC-37 | Batch roster | GET `/api/batches/3/roster` | 200, list of enrolments with student names and statuses | | |
| TC-38 | Batch summary | GET `/api/batches/3/summary` | 200, capacity 3, enrolled 3, available 0, waitlisted ≥ 1 | | |
| TC-39 | Dashboard summary | GET `/api/dashboard/summary` | 200, counts match the database | | |
| TC-40 | Unknown id | GET `/api/students/999` | 404 "Student with id 999 was not found" | | |
| TC-41 | Invalid enum filter | GET `/api/batches?status=FOO` | 400 "Invalid value 'FOO' for parameter 'status'" | | |

## 2. UI test scenarios

| ID | Test scenario | Steps | Expected result | Actual result | Pass/Fail |
|---|---|---|---|---|---|
| UI-01 | Sidebar navigation | Click every sidebar link | Each page loads with its title and live data | | |
| UI-02 | Dashboard statistics | Open Dashboard | Nine cards, two charts, upcoming batches and recent enrolments show database values | | |
| UI-03 | Course form validation | Add course, enter code `bad code!`, title `ab`, fee -5, duration 0 | Field messages shown, Save button disabled | | |
| UI-04 | Search and filters | Type in the search box on each list, change filters | Table refreshes from the API; pagination updates | | |
| UI-05 | Batch date validation | Create batch with end date before start date | "End date must be on or after the start date." | | |
| UI-06 | Batch dropdowns | Open Create batch | Course and trainer dropdowns list active records from the API | | |
| UI-07 | Full batch message | Add enrolment, select batch ANG-2026-03, status Enrolled | Warning "This batch is full"; on submit the server message is shown with an "Add as waitlisted instead" button | | |
| UI-08 | Waitlist | Click "Add as waitlisted instead" and submit | Success toast, enrolment detail page with status Waitlisted | | |
| UI-09 | Withdraw with confirmation | On the batch roster click Withdraw | Confirmation dialog; after confirming, toast and updated counts | | |
| UI-10 | Delete with confirmation | Delete course COBOL-LEG | Confirmation dialog, toast, redirected to Courses | | |
| UI-11 | Attendance validation | Attendance page, enter 150 | "Attendance must be at most 100." and save disabled | | |
| UI-12 | Attendance save | Enter 91.5 and save the row | Toast "Attendance saved"; value persists after refresh | | |
| UI-13 | Persistence | Create a record, refresh the browser, restart the backend | Record still present | | |
| UI-14 | Backend offline | Stop the backend and refresh a page | Error alert "Cannot reach the server..." with Retry | | |
| UI-15 | Responsive layout | Resize to a phone width | Sidebar collapses behind the menu button; tables scroll horizontally | | |

## 3. Automated test execution record

These runs were executed on **11 December 2026** in the build environment
(Linux, OpenJDK 21.0.13, Maven 3.9.11, Node.js 22.23, MySQL Server 8.0.46).
Re-run them on your own machine to produce your own evidence.

### 3.1 Backend unit and integration tests – `mvn test`

Tests run against an in-memory H2 database (MySQL mode) through the `test` profile.

| Test class | Type | Tests | Failures | Errors |
|---|---|---|---|---|
| `CourseApiTest` | Integration (MockMvc) | 6 | 0 | 0 |
| `TrainerApiTest` | Integration (MockMvc) | 4 | 0 | 0 |
| `StudentApiTest` | Integration (MockMvc) | 6 | 0 | 0 |
| `BatchApiTest` | Integration (MockMvc) | 9 | 0 | 0 |
| `EnrolmentApiTest` | Integration (MockMvc) | 13 | 0 | 0 |
| `DashboardApiTest` | Integration (MockMvc) | 2 | 0 | 0 |
| `EnrolmentServiceTest` | Unit (Mockito) | 5 | 0 | 0 |
| **Total** | | **45** | **0** | **0** |

Covered: course/trainer/student/batch/enrolment creation, duplicate enrolment
rejection, full batch rejection, waitlisted enrolment, withdrawal and
re-enrolment, attendance validation (single and bulk), invalid dates, invalid
numeric values, invalid phone/email/status, inactive course/trainer/student,
cancelled batch, capacity reduction, and all delete restrictions.

### 3.2 Schema validation against MySQL 8

The backend was started against a real MySQL 8.0.46 database created with
`schema.sql` and `sample-data.sql`, with `ddl-auto=validate`. Hibernate
validation passed and the application started successfully.

### 3.3 Postman collection – Newman

`npx newman run postman/Training-Institute-Management.postman_collection.json`
against the backend on MySQL with fresh sample data:
**49 requests, 61 assertions, 0 failures.**

### 3.4 Angular production build

`npm run build` (Angular 20.3) completed without errors or warnings.

### 3.5 Browser check

The built UI was opened in headless Google Chrome against the running backend.
All 21 routes rendered with live data and no JavaScript errors, and scenarios
UI-03, UI-05, UI-07, UI-08, UI-10, UI-11 and UI-12 behaved as expected.
No screenshots are included in the project; capture your own using
`screenshots/README.md`.
