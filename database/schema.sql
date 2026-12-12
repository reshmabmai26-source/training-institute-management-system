-- =====================================================================
-- Training Institute Course and Batch Management System
-- MySQL 8 schema (InnoDB, utf8mb4)
--
-- Run this script once in MySQL Workbench (or the mysql CLI) BEFORE
-- starting the Spring Boot backend. The backend uses
-- spring.jpa.hibernate.ddl-auto=validate and never changes the schema.
--
-- WARNING: the DROP TABLE statements below remove existing tables and
-- their data. Run this script only for a fresh setup.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS training_institute_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE training_institute_db;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS enrolments;
DROP TABLE IF EXISTS batches;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS trainers;
DROP TABLE IF EXISTS courses;
SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------------------
-- 1. COURSES
-- ---------------------------------------------------------------------
CREATE TABLE courses (
    course_id       BIGINT          NOT NULL AUTO_INCREMENT,
    course_code     VARCHAR(20)     NOT NULL,
    title           VARCHAR(150)    NOT NULL,
    category        VARCHAR(80)     NULL,
    duration_hours  INT             NOT NULL,
    fee             DECIMAL(10, 2)  NOT NULL DEFAULT 0.00,
    description     VARCHAR(1000)   NULL,
    active          BOOLEAN         NOT NULL DEFAULT TRUE,
    CONSTRAINT pk_courses PRIMARY KEY (course_id),
    CONSTRAINT uk_courses_code UNIQUE (course_code),
    CONSTRAINT chk_courses_duration CHECK (duration_hours > 0),
    CONSTRAINT chk_courses_fee CHECK (fee >= 0)
) ENGINE = InnoDB;

CREATE INDEX idx_courses_active ON courses (active);

-- ---------------------------------------------------------------------
-- 2. TRAINERS
-- ---------------------------------------------------------------------
CREATE TABLE trainers (
    trainer_id      BIGINT          NOT NULL AUTO_INCREMENT,
    trainer_code    VARCHAR(20)     NOT NULL,
    full_name       VARCHAR(120)    NOT NULL,
    email           VARCHAR(150)    NOT NULL,
    phone           VARCHAR(20)     NULL,
    expertise       VARCHAR(255)    NULL,
    active          BOOLEAN         NOT NULL DEFAULT TRUE,
    CONSTRAINT pk_trainers PRIMARY KEY (trainer_id),
    CONSTRAINT uk_trainers_code UNIQUE (trainer_code),
    CONSTRAINT uk_trainers_email UNIQUE (email)
) ENGINE = InnoDB;

CREATE INDEX idx_trainers_active ON trainers (active);

-- ---------------------------------------------------------------------
-- 3. STUDENTS
-- ---------------------------------------------------------------------
CREATE TABLE students (
    student_id          BIGINT          NOT NULL AUTO_INCREMENT,
    student_code        VARCHAR(20)     NOT NULL,
    full_name           VARCHAR(120)    NOT NULL,
    email               VARCHAR(150)    NOT NULL,
    phone               VARCHAR(20)     NULL,
    qualification       VARCHAR(120)    NULL,
    registration_date   DATE            NOT NULL,
    status              VARCHAR(20)     NOT NULL DEFAULT 'ACTIVE',
    CONSTRAINT pk_students PRIMARY KEY (student_id),
    CONSTRAINT uk_students_code UNIQUE (student_code),
    CONSTRAINT uk_students_email UNIQUE (email),
    CONSTRAINT chk_students_status CHECK (status IN ('ACTIVE', 'INACTIVE', 'GRADUATED', 'SUSPENDED'))
) ENGINE = InnoDB;

CREATE INDEX idx_students_status ON students (status);

-- ---------------------------------------------------------------------
-- 4. BATCHES  (many batches -> one course, many batches -> one trainer)
-- ---------------------------------------------------------------------
CREATE TABLE batches (
    batch_id        BIGINT          NOT NULL AUTO_INCREMENT,
    batch_code      VARCHAR(30)     NOT NULL,
    course_id       BIGINT          NOT NULL,
    trainer_id      BIGINT          NOT NULL,
    start_date      DATE            NOT NULL,
    end_date        DATE            NOT NULL,
    mode            VARCHAR(20)     NOT NULL,
    capacity        INT             NOT NULL,
    status          VARCHAR(20)     NOT NULL DEFAULT 'SCHEDULED',
    CONSTRAINT pk_batches PRIMARY KEY (batch_id),
    CONSTRAINT uk_batches_code UNIQUE (batch_code),
    -- RESTRICT: a course or trainer with batches can never be deleted by accident
    CONSTRAINT fk_batches_course FOREIGN KEY (course_id)
        REFERENCES courses (course_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_batches_trainer FOREIGN KEY (trainer_id)
        REFERENCES trainers (trainer_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT chk_batches_dates CHECK (start_date <= end_date),
    CONSTRAINT chk_batches_capacity CHECK (capacity > 0),
    CONSTRAINT chk_batches_mode CHECK (mode IN ('ONLINE', 'OFFLINE', 'HYBRID')),
    CONSTRAINT chk_batches_status CHECK (status IN ('SCHEDULED', 'RUNNING', 'COMPLETED', 'CANCELLED'))
) ENGINE = InnoDB;

CREATE INDEX idx_batches_status ON batches (status);
CREATE INDEX idx_batches_start_date ON batches (start_date);

-- ---------------------------------------------------------------------
-- 5. ENROLMENTS  (many enrolments -> one student, many -> one batch)
-- ---------------------------------------------------------------------
CREATE TABLE enrolments (
    enrolment_id            BIGINT          NOT NULL AUTO_INCREMENT,
    student_id              BIGINT          NOT NULL,
    batch_id                BIGINT          NOT NULL,
    enrolment_date          DATE            NOT NULL,
    status                  VARCHAR(20)     NOT NULL DEFAULT 'ENROLLED',
    attendance_percentage   DECIMAL(5, 2)   NOT NULL DEFAULT 0.00,
    remarks                 VARCHAR(500)    NULL,
    CONSTRAINT pk_enrolments PRIMARY KEY (enrolment_id),
    -- RESTRICT: students and batches with enrolments can never be deleted by accident
    CONSTRAINT fk_enrolments_student FOREIGN KEY (student_id)
        REFERENCES students (student_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_enrolments_batch FOREIGN KEY (batch_id)
        REFERENCES batches (batch_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT chk_enrolments_status CHECK (status IN ('ENROLLED', 'WAITLISTED', 'COMPLETED', 'WITHDRAWN')),
    CONSTRAINT chk_enrolments_attendance CHECK (attendance_percentage BETWEEN 0 AND 100)
) ENGINE = InnoDB;

-- Duplicate ACTIVE enrolments (ENROLLED/WAITLISTED) are prevented by the service layer,
-- because a student may legitimately re-enrol after withdrawing.
CREATE INDEX idx_enrolments_student_batch ON enrolments (student_id, batch_id);
CREATE INDEX idx_enrolments_status ON enrolments (status);

