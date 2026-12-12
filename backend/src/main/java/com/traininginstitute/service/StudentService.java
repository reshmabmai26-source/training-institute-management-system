package com.traininginstitute.service;

import com.traininginstitute.dto.PageResponse;
import com.traininginstitute.dto.StudentRequest;
import com.traininginstitute.dto.StudentResponse;
import com.traininginstitute.entity.Student;
import com.traininginstitute.entity.StudentStatus;
import com.traininginstitute.exception.ConflictException;
import com.traininginstitute.exception.ResourceNotFoundException;
import com.traininginstitute.repository.EnrolmentRepository;
import com.traininginstitute.repository.StudentRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

import static com.traininginstitute.config.PaginationUtils.like;
import static com.traininginstitute.config.PaginationUtils.normalize;

@Service
@Transactional(readOnly = true)
public class StudentService {

    private final StudentRepository studentRepository;
    private final EnrolmentRepository enrolmentRepository;

    public StudentService(StudentRepository studentRepository, EnrolmentRepository enrolmentRepository) {
        this.studentRepository = studentRepository;
        this.enrolmentRepository = enrolmentRepository;
    }

    public PageResponse<StudentResponse> list(String search, StudentStatus status, Pageable pageable) {
        Specification<Student> spec = (root, query, cb) -> cb.conjunction();
        String term = normalize(search);
        if (term != null) {
            spec = spec.and((root, query, cb) -> cb.or(
                    cb.like(cb.lower(root.get("studentCode")), like(term)),
                    cb.like(cb.lower(root.get("fullName")), like(term)),
                    cb.like(cb.lower(root.get("email")), like(term)),
                    cb.like(cb.lower(root.get("phone")), like(term))));
        }
        if (status != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), status));
        }
        return PageResponse.of(studentRepository.findAll(spec, pageable), this::toResponse);
    }

    public StudentResponse get(Long id) {
        return toResponse(findStudent(id));
    }

    @Transactional
    public StudentResponse create(StudentRequest request) {
        String code = request.studentCode().trim().toUpperCase();
        String email = request.email().trim().toLowerCase();
        if (studentRepository.existsByStudentCodeIgnoreCase(code)) {
            throw new ConflictException("Student code '" + code + "' already exists");
        }
        if (studentRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("A student with email '" + email + "' already exists");
        }
        Student student = new Student();
        apply(student, request, code, email);
        return toResponse(studentRepository.save(student));
    }

    @Transactional
    public StudentResponse update(Long id, StudentRequest request) {
        Student student = findStudent(id);
        String code = request.studentCode().trim().toUpperCase();
        String email = request.email().trim().toLowerCase();
        if (studentRepository.existsByStudentCodeIgnoreCaseAndStudentIdNot(code, id)) {
            throw new ConflictException("Student code '" + code + "' already exists");
        }
        if (studentRepository.existsByEmailIgnoreCaseAndStudentIdNot(email, id)) {
            throw new ConflictException("A student with email '" + email + "' already exists");
        }
        apply(student, request, code, email);
        return toResponse(student);
    }

    @Transactional
    public StudentResponse updateStatus(Long id, StudentStatus status) {
        Student student = findStudent(id);
        student.setStatus(status);
        return toResponse(student);
    }

    @Transactional
    public void delete(Long id) {
        Student student = findStudent(id);
        long enrolments = enrolmentRepository.countByStudentStudentId(id);
        if (enrolments > 0) {
            throw new ConflictException("Student '" + student.getStudentCode() + "' cannot be deleted because they have "
                    + enrolments + " enrolment(s). Mark the student as INACTIVE instead.");
        }
        studentRepository.delete(student);
    }

    Student findStudent(Long id) {
        return studentRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Student", id));
    }

    private void apply(Student student, StudentRequest r, String code, String email) {
        student.setStudentCode(code);
        student.setFullName(r.fullName().trim());
        student.setEmail(email);
        student.setPhone(normalize(r.phone()));
        student.setQualification(normalize(r.qualification()));
        if (r.registrationDate() != null) {
            student.setRegistrationDate(r.registrationDate());
        } else if (student.getRegistrationDate() == null) {
            student.setRegistrationDate(LocalDate.now());
        }
        if (r.status() != null) {
            student.setStatus(r.status());
        } else if (student.getStatus() == null) {
            student.setStatus(StudentStatus.ACTIVE);
        }
    }

    private StudentResponse toResponse(Student student) {
        return StudentResponse.from(student, enrolmentRepository.countByStudentStudentId(student.getStudentId()));
    }
}
