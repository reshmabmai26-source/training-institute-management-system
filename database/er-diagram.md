# ER Diagram – training_institute_db

The database has exactly five business tables. Enum values are stored as
`VARCHAR` and restricted with `CHECK` constraints. All foreign keys use
`ON DELETE RESTRICT` so that dependent records are never deleted by accident.

```mermaid
erDiagram
    COURSES ||--o{ BATCHES : "is offered as"
    TRAINERS ||--o{ BATCHES : "conducts"
    BATCHES ||--o{ ENROLMENTS : "contains"
    STUDENTS ||--o{ ENROLMENTS : "has"

    COURSES {
        BIGINT course_id PK "AUTO_INCREMENT"
        VARCHAR(20) course_code UK "NOT NULL"
        VARCHAR(150) title "NOT NULL"
        VARCHAR(80) category
        INT duration_hours "NOT NULL, > 0"
        DECIMAL(10_2) fee "NOT NULL, >= 0"
        VARCHAR(1000) description
        BOOLEAN active "NOT NULL, default TRUE"
    }

    TRAINERS {
        BIGINT trainer_id PK "AUTO_INCREMENT"
        VARCHAR(20) trainer_code UK "NOT NULL"
        VARCHAR(120) full_name "NOT NULL"
        VARCHAR(150) email UK "NOT NULL"
        VARCHAR(20) phone
        VARCHAR(255) expertise
        BOOLEAN active "NOT NULL, default TRUE"
    }

    STUDENTS {
        BIGINT student_id PK "AUTO_INCREMENT"
        VARCHAR(20) student_code UK "NOT NULL"
        VARCHAR(120) full_name "NOT NULL"
        VARCHAR(150) email UK "NOT NULL"
        VARCHAR(20) phone
        VARCHAR(120) qualification
        DATE registration_date "NOT NULL"
        VARCHAR(20) status "ACTIVE | INACTIVE | GRADUATED | SUSPENDED"
    }

    BATCHES {
        BIGINT batch_id PK "AUTO_INCREMENT"
        VARCHAR(30) batch_code UK "NOT NULL"
        BIGINT course_id FK "NOT NULL -> courses"
        BIGINT trainer_id FK "NOT NULL -> trainers"
        DATE start_date "NOT NULL"
        DATE end_date "NOT NULL, >= start_date"
        VARCHAR(20) mode "ONLINE | OFFLINE | HYBRID"
        INT capacity "NOT NULL, > 0"
        VARCHAR(20) status "SCHEDULED | RUNNING | COMPLETED | CANCELLED"
    }

    ENROLMENTS {
        BIGINT enrolment_id PK "AUTO_INCREMENT"
        BIGINT student_id FK "NOT NULL -> students"
        BIGINT batch_id FK "NOT NULL -> batches"
        DATE enrolment_date "NOT NULL"
        VARCHAR(20) status "ENROLLED | WAITLISTED | COMPLETED | WITHDRAWN"
        DECIMAL(5_2) attendance_percentage "0 to 100"
        VARCHAR(500) remarks
    }
```

> Mermaid does not allow commas inside type names, so `DECIMAL(10_2)` above
> means `DECIMAL(10,2)` in `schema.sql`.

## Relationships

| Relationship | Cardinality | Foreign key | Delete rule |
|---|---|---|---|
| Course → Batch | One course has many batches | `batches.course_id` | RESTRICT (deactivate the course instead) |
| Trainer → Batch | One trainer conducts many batches | `batches.trainer_id` | RESTRICT (deactivate the trainer instead) |
| Student → Enrolment | One student has many enrolments | `enrolments.student_id` | RESTRICT (mark the student INACTIVE instead) |
| Batch → Enrolment | One batch has many enrolments | `enrolments.batch_id` | RESTRICT (cancel the batch instead) |

Student ↔ Batch is a many-to-many relationship resolved through the
`enrolments` table, which also stores the enrolment status and the attendance
percentage (there is no separate attendance table).

## Unique business identifiers

`course_code`, `trainer_code`, `trainer.email`, `student_code`,
`student.email` and `batch_code` are unique. A student may only have one
*active* (ENROLLED or WAITLISTED) enrolment per batch; this is enforced in the
service layer because a student may legitimately re-enrol after withdrawing.
