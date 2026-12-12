-- =====================================================================
-- Sample data for training_institute_db
-- Run AFTER schema.sql. Dates are relative to CURDATE() so that the
-- dashboard always shows running, upcoming and completed batches.
-- All names, emails and phone numbers are fictitious.
-- =====================================================================

USE training_institute_db;

-- ---------------------------------------------------------------------
-- Courses (course 8 is inactive and has no batches, so it can be deleted)
-- ---------------------------------------------------------------------
INSERT INTO courses (course_id, course_code, title, category, duration_hours, fee, description, active) VALUES
(1, 'JAVA-FS',   'Full Stack Java Development',        'Software Development', 240, 45000.00, 'Core Java, Spring Boot, REST APIs, Angular and MySQL with a capstone project.', TRUE),
(2, 'PY-DS',     'Python for Data Science',            'Data Science',         160, 38000.00, 'Python, NumPy, pandas, data visualisation and introductory machine learning.', TRUE),
(3, 'WEB-ANG',   'Angular Front-End Development',      'Web Development',      120, 28000.00, 'TypeScript, Angular components, routing, reactive forms and HttpClient.', TRUE),
(4, 'SQL-DBA',   'MySQL Database Administration',      'Databases',             80, 18000.00, 'Schema design, indexing, backup and recovery, user management and tuning.', TRUE),
(5, 'CLOUD-AWS', 'AWS Cloud Practitioner',             'Cloud Computing',       60, 22000.00, 'Cloud concepts, core AWS services, security, pricing and certification preparation.', TRUE),
(6, 'DEVOPS',    'DevOps with Docker and Kubernetes',  'DevOps',               100, 32000.00, 'Git workflows, CI/CD pipelines, containers, Kubernetes and monitoring.', TRUE),
(7, 'UIUX',      'UI/UX Design Fundamentals',          'Design',                72, 20000.00, 'User research, wireframing, prototyping and usability testing.', TRUE),
(8, 'COBOL-LEG', 'Legacy COBOL Programming',           'Software Development',  90, 15000.00, 'Discontinued course retained for historical records.', FALSE);

-- ---------------------------------------------------------------------
-- Trainers (trainer 6 is inactive and has no batches)
-- ---------------------------------------------------------------------
INSERT INTO trainers (trainer_id, trainer_code, full_name, email, phone, expertise, active) VALUES
(1, 'TR-001', 'Arjun Mehta',      'arjun.mehta@institute.example',     '9876500001', 'Java, Spring Boot, Microservices', TRUE),
(2, 'TR-002', 'Sofia Fernandes',  'sofia.fernandes@institute.example', '9876500002', 'Python, Data Science, AWS',        TRUE),
(3, 'TR-003', 'Daniel Okafor',    'daniel.okafor@institute.example',   '9876500003', 'Angular, TypeScript, UI/UX',       TRUE),
(4, 'TR-004', 'Meera Nair',       'meera.nair@institute.example',      '9876500004', 'MySQL, Oracle, Data Modelling',    TRUE),
(5, 'TR-005', 'Lucas Brandt',     'lucas.brandt@institute.example',    '9876500005', 'DevOps, Docker, Kubernetes',       TRUE),
(6, 'TR-006', 'Hannah Kim',       'hannah.kim@institute.example',      '9876500006', 'COBOL, Mainframes',                FALSE);

-- ---------------------------------------------------------------------
-- Students
-- ---------------------------------------------------------------------
INSERT INTO students (student_id, student_code, full_name, email, phone, qualification, registration_date, status) VALUES
(1,  'STU-0001', 'Aisha Khan',        'aisha.khan@mail.example',        '9123400001', 'B.Tech Computer Science', DATE_SUB(CURDATE(), INTERVAL 240 DAY), 'ACTIVE'),
(2,  'STU-0002', 'Rohan Verma',       'rohan.verma@mail.example',       '9123400002', 'B.Sc Information Technology', DATE_SUB(CURDATE(), INTERVAL 235 DAY), 'ACTIVE'),
(3,  'STU-0003', 'Emily Carter',      'emily.carter@mail.example',      '9123400003', 'BCA', DATE_SUB(CURDATE(), INTERVAL 230 DAY), 'ACTIVE'),
(4,  'STU-0004', 'Vikram Singh',      'vikram.singh@mail.example',      '9123400004', 'MCA', DATE_SUB(CURDATE(), INTERVAL 228 DAY), 'GRADUATED'),
(5,  'STU-0005', 'Priya Iyer',        'priya.iyer@mail.example',        '9123400005', 'B.E Electronics', DATE_SUB(CURDATE(), INTERVAL 60 DAY), 'ACTIVE'),
(6,  'STU-0006', 'Omar Haddad',       'omar.haddad@mail.example',       '9123400006', 'B.Sc Mathematics', DATE_SUB(CURDATE(), INTERVAL 58 DAY), 'ACTIVE'),
(7,  'STU-0007', 'Neha Joshi',        'neha.joshi@mail.example',        '9123400007', 'M.Sc Statistics', DATE_SUB(CURDATE(), INTERVAL 55 DAY), 'ACTIVE'),
(8,  'STU-0008', 'Kenji Watanabe',    'kenji.watanabe@mail.example',    '9123400008', 'B.Com', DATE_SUB(CURDATE(), INTERVAL 50 DAY), 'ACTIVE'),
(9,  'STU-0009', 'Fatima Sheikh',     'fatima.sheikh@mail.example',     '9123400009', 'B.Tech Mechanical', DATE_SUB(CURDATE(), INTERVAL 48 DAY), 'ACTIVE'),
(10, 'STU-0010', 'Rahul Das',         'rahul.das@mail.example',         '9123400010', 'BCA', DATE_SUB(CURDATE(), INTERVAL 40 DAY), 'ACTIVE'),
(11, 'STU-0011', 'Grace Thomas',      'grace.thomas@mail.example',      '9123400011', 'B.Sc Computer Science', DATE_SUB(CURDATE(), INTERVAL 38 DAY), 'ACTIVE'),
(12, 'STU-0012', 'Ananya Reddy',      'ananya.reddy@mail.example',      '9123400012', 'B.Des', DATE_SUB(CURDATE(), INTERVAL 36 DAY), 'ACTIVE'),
(13, 'STU-0013', 'Samuel Mensah',     'samuel.mensah@mail.example',     '9123400013', 'Diploma in IT', DATE_SUB(CURDATE(), INTERVAL 30 DAY), 'ACTIVE'),
(14, 'STU-0014', 'Zara Ali',          'zara.ali@mail.example',          '9123400014', 'B.Tech Civil', DATE_SUB(CURDATE(), INTERVAL 20 DAY), 'ACTIVE'),
(15, 'STU-0015', 'Karan Malhotra',    'karan.malhotra@mail.example',    '9123400015', 'BBA', DATE_SUB(CURDATE(), INTERVAL 15 DAY), 'INACTIVE');

-- ---------------------------------------------------------------------
-- Batches
--   ANG-2026-03 has capacity 3 and is FULL (useful for testing the 409 rule)
--   UX-2026-01 is CANCELLED (rejects new enrolments)
--   JFS-2027-01 has no enrolments (can be deleted)
-- ---------------------------------------------------------------------
INSERT INTO batches (batch_id, batch_code, course_id, trainer_id, start_date, end_date, mode, capacity, status) VALUES
(1, 'JFS-2026-01', 1, 1, DATE_SUB(CURDATE(), INTERVAL 200 DAY), DATE_SUB(CURDATE(), INTERVAL 20 DAY), 'OFFLINE', 20, 'COMPLETED'),
(2, 'PDS-2026-02', 2, 2, DATE_SUB(CURDATE(), INTERVAL 30 DAY),  DATE_ADD(CURDATE(), INTERVAL 60 DAY),  'HYBRID',  25, 'RUNNING'),
(3, 'ANG-2026-03', 3, 3, DATE_SUB(CURDATE(), INTERVAL 15 DAY),  DATE_ADD(CURDATE(), INTERVAL 45 DAY),  'ONLINE',   3, 'RUNNING'),
(4, 'SQL-2027-01', 4, 4, DATE_ADD(CURDATE(), INTERVAL 10 DAY),  DATE_ADD(CURDATE(), INTERVAL 40 DAY),  'OFFLINE', 15, 'SCHEDULED'),
(5, 'AWS-2027-01', 5, 2, DATE_ADD(CURDATE(), INTERVAL 20 DAY),  DATE_ADD(CURDATE(), INTERVAL 35 DAY),  'ONLINE',  30, 'SCHEDULED'),
(6, 'DEV-2027-01', 6, 5, DATE_ADD(CURDATE(), INTERVAL 35 DAY),  DATE_ADD(CURDATE(), INTERVAL 95 DAY),  'HYBRID',  20, 'SCHEDULED'),
(7, 'UX-2026-01',  7, 3, DATE_ADD(CURDATE(), INTERVAL 5 DAY),   DATE_ADD(CURDATE(), INTERVAL 40 DAY),  'OFFLINE', 15, 'CANCELLED'),
(8, 'JFS-2027-01', 1, 1, DATE_ADD(CURDATE(), INTERVAL 45 DAY),  DATE_ADD(CURDATE(), INTERVAL 165 DAY), 'OFFLINE', 25, 'SCHEDULED');

-- ---------------------------------------------------------------------
-- Enrolments
-- ---------------------------------------------------------------------
INSERT INTO enrolments (enrolment_id, student_id, batch_id, enrolment_date, status, attendance_percentage, remarks) VALUES
-- Completed batch JFS-2026-01
(1,  1,  1, DATE_SUB(CURDATE(), INTERVAL 210 DAY), 'COMPLETED',  92.50, 'Excellent capstone project'),
(2,  2,  1, DATE_SUB(CURDATE(), INTERVAL 209 DAY), 'COMPLETED',  88.00, NULL),
(3,  3,  1, DATE_SUB(CURDATE(), INTERVAL 207 DAY), 'COMPLETED',  95.25, 'Top performer'),
(4,  4,  1, DATE_SUB(CURDATE(), INTERVAL 205 DAY), 'COMPLETED',  76.00, 'Needs to submit final assignment'),
-- Running batch PDS-2026-02
(5,  5,  2, DATE_SUB(CURDATE(), INTERVAL 35 DAY),  'ENROLLED',   85.00, NULL),
(6,  6,  2, DATE_SUB(CURDATE(), INTERVAL 34 DAY),  'ENROLLED',   78.50, NULL),
(7,  7,  2, DATE_SUB(CURDATE(), INTERVAL 34 DAY),  'ENROLLED',   90.00, 'Class representative'),
(8,  8,  2, DATE_SUB(CURDATE(), INTERVAL 33 DAY),  'ENROLLED',   66.00, 'Attendance warning issued'),
(9,  9,  2, DATE_SUB(CURDATE(), INTERVAL 32 DAY),  'ENROLLED',   72.75, NULL),
(10, 1,  2, DATE_SUB(CURDATE(), INTERVAL 35 DAY),  'WITHDRAWN',  10.00, 'Withdrew due to schedule clash'),
-- Running batch ANG-2026-03 (capacity 3 - full, one waitlisted)
(11, 10, 3, DATE_SUB(CURDATE(), INTERVAL 20 DAY),  'ENROLLED',   95.00, NULL),
(12, 11, 3, DATE_SUB(CURDATE(), INTERVAL 19 DAY),  'ENROLLED',   80.00, NULL),
(13, 12, 3, DATE_SUB(CURDATE(), INTERVAL 18 DAY),  'ENROLLED',   88.00, NULL),
(14, 13, 3, DATE_SUB(CURDATE(), INTERVAL 17 DAY),  'WAITLISTED',  0.00, 'Waiting for a seat'),
-- Scheduled batches
(15, 1,  4, DATE_SUB(CURDATE(), INTERVAL 5 DAY),   'ENROLLED',    0.00, NULL),
(16, 2,  4, DATE_SUB(CURDATE(), INTERVAL 4 DAY),   'ENROLLED',    0.00, NULL),
(17, 3,  5, DATE_SUB(CURDATE(), INTERVAL 3 DAY),   'ENROLLED',    0.00, NULL),
(18, 14, 5, DATE_SUB(CURDATE(), INTERVAL 2 DAY),   'ENROLLED',    0.00, 'Referred by alumni'),
(19, 5,  6, DATE_SUB(CURDATE(), INTERVAL 1 DAY),   'ENROLLED',    0.00, NULL);
