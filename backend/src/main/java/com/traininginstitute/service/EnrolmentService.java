package com.traininginstitute.service;

import com.traininginstitute.dto.EnrolmentRequest;
import com.traininginstitute.dto.EnrolmentResponse;
import com.traininginstitute.dto.PageResponse;
import com.traininginstitute.entity.*;
import com.traininginstitute.exception.BadRequestException;
import com.traininginstitute.exception.ConflictException;
import com.traininginstitute.exception.ResourceNotFoundException;
import com.traininginstitute.repository.BatchRepository;
import com.traininginstitute.repository.EnrolmentRepository;
import com.traininginstitute.repository.StudentRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;

import static com.traininginstitute.config.PaginationUtils.like;
import static com.traininginstitute.config.PaginationUtils.normalize;

/**
 * Enrolment business rules: duplicate detection, capacity control, waitlisting,
 * withdrawal and attendance tracking.
 */
@Service
@Transactional(readOnly = true)
public class EnrolmentService {

    private final EnrolmentRepository enrolmentRepository;
    private final StudentRepository studentRepository;
    private final BatchRepository batchRepository;

    public EnrolmentService(EnrolmentRepository enrolmentRepository, StudentRepository studentRepository,
                            BatchRepository batchRepository) {
        this.enrolmentRepository = enrolmentRepository;
        this.studentRepository = studentRepository;
        this.batchRepository = batchRepository;
    }

    public PageResponse<EnrolmentResponse> list(String search, EnrolmentStatus status, Long batchId,
                                                Long studentId, Pageable pageable) {
        Specification<Enrolment> spec = (root, query, cb) -> cb.conjunction();
        String term = normalize(search);
        if (term != null) {
            spec = spec.and((root, query, cb) -> cb.or(
                    cb.like(cb.lower(root.get("student").get("fullName")), like(term)),
                    cb.like(cb.lower(root.get("student").get("studentCode")), like(term)),
                    cb.like(cb.lower(root.get("batch").get("batchCode")), like(term)),
                    cb.like(cb.lower(root.get("batch").get("course").get("title")), like(term))));
        }
        if (status != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), status));
        }
        if (batchId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("batch").get("batchId"), batchId));
        }
        if (studentId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("student").get("studentId"), studentId));
        }
        return PageResponse.of(enrolmentRepository.findAll(spec, pageable), EnrolmentResponse::from);
    }

    public EnrolmentResponse get(Long id) {
        return EnrolmentResponse.from(findEnrolment(id));
    }

    /**
     * Enrols a student following the capacity algorithm:
     * batch exists, student exists, batch open, no duplicate, count enrolled, compare with capacity.
     */
    @Transactional
    public EnrolmentResponse create(EnrolmentRequest request) {
        // 1. Batch exists (row locked to keep the capacity check consistent under concurrency)
        Batch batch = batchRepository.findByIdForUpdate(request.batchId())
                .orElseThrow(() -> new ResourceNotFoundException("Batch", request.batchId()));
        // 2. Student exists
        Student student = studentRepository.findById(request.studentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student", request.studentId()));

        EnrolmentStatus status = request.status() == null ? EnrolmentStatus.ENROLLED : request.status();
        if (!status.isActive()) {
            throw new BadRequestException("status", "A new enrolment must have status ENROLLED or WAITLISTED");
        }
        LocalDate enrolmentDate = request.enrolmentDate() == null ? LocalDate.now() : request.enrolmentDate();

        // 3. Batch accepts enrolments, student is eligible
        requireBatchOpen(batch);
        requireStudentEligible(student);
        validateEnrolmentDate(enrolmentDate, batch);

        // 4. Duplicate active enrolment
        if (enrolmentRepository.existsByStudentStudentIdAndBatchBatchIdAndStatusIn(
                student.getStudentId(), batch.getBatchId(), EnrolmentStatus.ACTIVE_STATUSES)) {
            throw new ConflictException("Student '" + student.getFullName() + "' already has an active enrolment in batch '"
                    + batch.getBatchCode() + "'");
        }

        // 5-9. Capacity check only applies to ENROLLED; WAITLISTED never consumes a seat
        if (status == EnrolmentStatus.ENROLLED) {
            long enrolled = enrolmentRepository.countByBatchBatchIdAndStatus(batch.getBatchId(), EnrolmentStatus.ENROLLED);
            requireSeat(batch, enrolled);
        }

        Enrolment enrolment = new Enrolment();
        enrolment.setStudent(student);
        enrolment.setBatch(batch);
        enrolment.setEnrolmentDate(enrolmentDate);
        enrolment.setStatus(status);
        enrolment.setAttendancePercentage(scale(request.attendancePercentage() == null
                ? BigDecimal.ZERO : request.attendancePercentage()));
        enrolment.setRemarks(normalize(request.remarks()));
        Enrolment saved = enrolmentRepository.save(enrolment);
        return EnrolmentResponse.from(saved);
    }

    @Transactional
    public EnrolmentResponse update(Long id, EnrolmentRequest request) {
        Enrolment enrolment = findEnrolment(id);
        EnrolmentStatus newStatus = request.status() == null ? enrolment.getStatus() : request.status();
        boolean batchChanged = !enrolment.getBatch().getBatchId().equals(request.batchId());
        boolean studentChanged = !enrolment.getStudent().getStudentId().equals(request.studentId());

        Batch batch = batchChanged || newStatus == EnrolmentStatus.ENROLLED
                ? batchRepository.findByIdForUpdate(request.batchId())
                    .orElseThrow(() -> new ResourceNotFoundException("Batch", request.batchId()))
                : enrolment.getBatch();
        Student student = studentChanged
                ? studentRepository.findById(request.studentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Student", request.studentId()))
                : enrolment.getStudent();

        boolean becomingActive = newStatus.isActive() && !enrolment.getStatus().isActive();
        if (newStatus.isActive() && (batchChanged || studentChanged || becomingActive)) {
            requireBatchOpen(batch);
            requireStudentEligible(student);
            if (enrolmentRepository.existsByStudentStudentIdAndBatchBatchIdAndStatusInAndEnrolmentIdNot(
                    student.getStudentId(), batch.getBatchId(), EnrolmentStatus.ACTIVE_STATUSES, id)) {
                throw new ConflictException("Student '" + student.getFullName()
                        + "' already has an active enrolment in batch '" + batch.getBatchCode() + "'");
            }
        }

        boolean needsSeat = newStatus == EnrolmentStatus.ENROLLED
                && (batchChanged || enrolment.getStatus() != EnrolmentStatus.ENROLLED);
        if (needsSeat) {
            long enrolled = enrolmentRepository.countByBatchBatchIdAndStatusAndEnrolmentIdNot(
                    batch.getBatchId(), EnrolmentStatus.ENROLLED, id);
            requireSeat(batch, enrolled);
        }

        LocalDate enrolmentDate = request.enrolmentDate() == null ? enrolment.getEnrolmentDate() : request.enrolmentDate();
        validateEnrolmentDate(enrolmentDate, batch);

        enrolment.setBatch(batch);
        enrolment.setStudent(student);
        enrolment.setEnrolmentDate(enrolmentDate);
        enrolment.setStatus(newStatus);
        if (request.attendancePercentage() != null) {
            enrolment.setAttendancePercentage(scale(request.attendancePercentage()));
        }
        enrolment.setRemarks(normalize(request.remarks()));
        enrolmentRepository.flush();
        return EnrolmentResponse.from(findEnrolment(id));
    }

    /** Withdraws an enrolment, which frees its seat in the batch. */
    @Transactional
    public EnrolmentResponse withdraw(Long id) {
        Enrolment enrolment = findEnrolment(id);
        if (enrolment.getStatus() == EnrolmentStatus.WITHDRAWN) {
            throw new ConflictException("Enrolment " + id + " is already withdrawn");
        }
        if (enrolment.getStatus() == EnrolmentStatus.COMPLETED) {
            throw new ConflictException("Enrolment " + id + " is completed and cannot be withdrawn");
        }
        enrolment.setStatus(EnrolmentStatus.WITHDRAWN);
        return EnrolmentResponse.from(enrolment);
    }

    @Transactional
    public EnrolmentResponse updateAttendance(Long id, BigDecimal attendancePercentage) {
        Enrolment enrolment = findEnrolment(id);
        if (enrolment.getStatus() == EnrolmentStatus.WITHDRAWN) {
            throw new ConflictException("Attendance cannot be updated for a withdrawn enrolment");
        }
        enrolment.setAttendancePercentage(scale(attendancePercentage));
        return EnrolmentResponse.from(enrolment);
    }

    @Transactional
    public void delete(Long id) {
        enrolmentRepository.delete(findEnrolment(id));
    }

    Enrolment findEnrolment(Long id) {
        return enrolmentRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Enrolment", id));
    }

    private void requireBatchOpen(Batch batch) {
        if (batch.getStatus() == BatchStatus.CANCELLED) {
            throw new ConflictException("Batch '" + batch.getBatchCode() + "' is cancelled and cannot accept new enrolments");
        }
        if (!batch.getStatus().acceptsEnrolments()) {
            throw new ConflictException("Batch '" + batch.getBatchCode() + "' is " + batch.getStatus()
                    + " and is not accepting enrolments");
        }
    }

    private void requireStudentEligible(Student student) {
        if (student.getStatus() != StudentStatus.ACTIVE) {
            throw new ConflictException("Student '" + student.getFullName() + "' is " + student.getStatus()
                    + "; only ACTIVE students can be enrolled");
        }
    }

    private void requireSeat(Batch batch, long enrolled) {
        if (enrolled >= batch.getCapacity()) {
            throw new ConflictException("Batch '" + batch.getBatchCode() + "' is full (" + enrolled + "/" + batch.getCapacity()
                    + " seats taken). Choose another batch or add the student as WAITLISTED.");
        }
    }

    private void validateEnrolmentDate(LocalDate enrolmentDate, Batch batch) {
        if (enrolmentDate.isAfter(LocalDate.now())) {
            throw new BadRequestException("enrolmentDate", "Enrolment date cannot be in the future");
        }
        if (enrolmentDate.isAfter(batch.getEndDate())) {
            throw new BadRequestException("enrolmentDate", "Enrolment date cannot be after the batch end date ("
                    + batch.getEndDate() + ")");
        }
    }

    private BigDecimal scale(BigDecimal value) {
        return value.setScale(2, RoundingMode.HALF_UP);
    }
}
