package com.traininginstitute.service;

import com.traininginstitute.dto.*;
import com.traininginstitute.entity.*;
import com.traininginstitute.exception.BadRequestException;
import com.traininginstitute.exception.ConflictException;
import com.traininginstitute.exception.ResourceNotFoundException;
import com.traininginstitute.repository.BatchRepository;
import com.traininginstitute.repository.CourseRepository;
import com.traininginstitute.repository.EnrolmentRepository;
import com.traininginstitute.repository.TrainerRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

import static com.traininginstitute.config.PaginationUtils.like;
import static com.traininginstitute.config.PaginationUtils.normalize;

@Service
@Transactional(readOnly = true)
public class BatchService {

    private final BatchRepository batchRepository;
    private final CourseRepository courseRepository;
    private final TrainerRepository trainerRepository;
    private final EnrolmentRepository enrolmentRepository;

    public BatchService(BatchRepository batchRepository, CourseRepository courseRepository,
                        TrainerRepository trainerRepository, EnrolmentRepository enrolmentRepository) {
        this.batchRepository = batchRepository;
        this.courseRepository = courseRepository;
        this.trainerRepository = trainerRepository;
        this.enrolmentRepository = enrolmentRepository;
    }

    public PageResponse<BatchResponse> list(String search, BatchStatus status, BatchMode mode,
                                            Long courseId, Long trainerId, Pageable pageable) {
        Specification<Batch> spec = (root, query, cb) -> cb.conjunction();
        String term = normalize(search);
        if (term != null) {
            spec = spec.and((root, query, cb) -> cb.or(
                    cb.like(cb.lower(root.get("batchCode")), like(term)),
                    cb.like(cb.lower(root.get("course").get("title")), like(term)),
                    cb.like(cb.lower(root.get("course").get("courseCode")), like(term)),
                    cb.like(cb.lower(root.get("trainer").get("fullName")), like(term))));
        }
        if (status != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), status));
        }
        if (mode != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("mode"), mode));
        }
        if (courseId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("course").get("courseId"), courseId));
        }
        if (trainerId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("trainer").get("trainerId"), trainerId));
        }
        Page<Batch> page = batchRepository.findAll(spec, pageable);
        Map<Long, Map<EnrolmentStatus, Long>> counts =
                countsFor(page.getContent().stream().map(Batch::getBatchId).toList());
        return PageResponse.of(page, b -> toResponse(b, counts));
    }

    public BatchResponse get(Long id) {
        Batch batch = findBatch(id);
        return toResponse(batch, countsFor(List.of(id)));
    }

    @Transactional
    public BatchResponse create(BatchRequest request) {
        String code = request.batchCode().trim().toUpperCase();
        if (batchRepository.existsByBatchCodeIgnoreCase(code)) {
            throw new ConflictException("Batch code '" + code + "' already exists");
        }
        validateDates(request);
        Course course = courseRepository.findById(request.courseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course", request.courseId()));
        Trainer trainer = trainerRepository.findById(request.trainerId())
                .orElseThrow(() -> new ResourceNotFoundException("Trainer", request.trainerId()));
        requireActive(course, trainer);

        Batch batch = new Batch();
        batch.setBatchCode(code);
        batch.setCourse(course);
        batch.setTrainer(trainer);
        applySchedule(batch, request);
        batch.setStatus(request.status() == null ? BatchStatus.SCHEDULED : request.status());
        Batch saved = batchRepository.save(batch);
        return toResponse(saved, Map.of());
    }

    @Transactional
    public BatchResponse update(Long id, BatchRequest request) {
        Batch batch = findBatch(id);
        String code = request.batchCode().trim().toUpperCase();
        if (batchRepository.existsByBatchCodeIgnoreCaseAndBatchIdNot(code, id)) {
            throw new ConflictException("Batch code '" + code + "' already exists");
        }
        validateDates(request);

        // A course or trainer change is a new assignment, so both must be active.
        if (!batch.getCourse().getCourseId().equals(request.courseId())) {
            Course course = courseRepository.findById(request.courseId())
                    .orElseThrow(() -> new ResourceNotFoundException("Course", request.courseId()));
            if (!course.isActive()) {
                throw new ConflictException("Course '" + course.getCourseCode() + "' is inactive and cannot be assigned to a batch");
            }
            batch.setCourse(course);
        }
        if (!batch.getTrainer().getTrainerId().equals(request.trainerId())) {
            Trainer trainer = trainerRepository.findById(request.trainerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Trainer", request.trainerId()));
            if (!trainer.isActive()) {
                throw new ConflictException("Trainer '" + trainer.getTrainerCode() + "' is inactive and cannot be assigned to a batch");
            }
            batch.setTrainer(trainer);
        }

        long enrolled = enrolmentRepository.countByBatchBatchIdAndStatus(id, EnrolmentStatus.ENROLLED);
        if (request.capacity() < enrolled) {
            throw new ConflictException("Capacity cannot be reduced to " + request.capacity()
                    + " because " + enrolled + " student(s) are already enrolled in this batch");
        }
        batch.setBatchCode(code);
        applySchedule(batch, request);
        if (request.status() != null) {
            batch.setStatus(request.status());
        }
        return toResponse(batch, countsFor(List.of(id)));
    }

    @Transactional
    public BatchResponse cancel(Long id) {
        Batch batch = findBatch(id);
        if (batch.getStatus() == BatchStatus.CANCELLED) {
            throw new ConflictException("Batch '" + batch.getBatchCode() + "' is already cancelled");
        }
        if (batch.getStatus() == BatchStatus.COMPLETED) {
            throw new ConflictException("Batch '" + batch.getBatchCode() + "' is completed and cannot be cancelled");
        }
        batch.setStatus(BatchStatus.CANCELLED);
        return toResponse(batch, countsFor(List.of(id)));
    }

    @Transactional
    public void delete(Long id) {
        Batch batch = findBatch(id);
        long enrolments = enrolmentRepository.countByBatchBatchId(id);
        if (enrolments > 0) {
            throw new ConflictException("Batch '" + batch.getBatchCode() + "' cannot be deleted because it has "
                    + enrolments + " enrolment(s). Cancel the batch instead.");
        }
        batchRepository.delete(batch);
    }

    /** All enrolments of the batch (including withdrawn), sorted by student name. */
    public List<EnrolmentResponse> roster(Long id) {
        findBatch(id);
        return enrolmentRepository.findByBatchBatchIdOrderByStudentFullNameAsc(id).stream()
                .map(EnrolmentResponse::from).toList();
    }

    /** Students who attend (or attended) the batch: ENROLLED and COMPLETED enrolments. */
    private static final Set<EnrolmentStatus> ATTENDING = EnumSet.of(EnrolmentStatus.ENROLLED, EnrolmentStatus.COMPLETED);

    /** Attendance records of the batch (enrolled and completed students). */
    public List<EnrolmentResponse> attendance(Long id) {
        findBatch(id);
        return enrolmentRepository.findByBatchBatchIdAndStatusInOrderByStudentFullNameAsc(id, ATTENDING).stream()
                .map(EnrolmentResponse::from).toList();
    }

    @Transactional
    public List<EnrolmentResponse> updateAttendance(Long id, BulkAttendanceUpdateRequest request) {
        findBatch(id);
        Map<Long, BigDecimal> updates = new LinkedHashMap<>();
        request.entries().forEach(e -> updates.put(e.enrolmentId(), e.attendancePercentage()));
        List<Enrolment> enrolments = enrolmentRepository.findAllById(updates.keySet());
        if (enrolments.size() != updates.size()) {
            Set<Long> found = new HashSet<>();
            enrolments.forEach(e -> found.add(e.getEnrolmentId()));
            Long missing = updates.keySet().stream().filter(k -> !found.contains(k)).findFirst().orElse(null);
            throw new ResourceNotFoundException("Enrolment", missing);
        }
        for (Enrolment e : enrolments) {
            if (!e.getBatch().getBatchId().equals(id)) {
                throw new BadRequestException("Enrolment " + e.getEnrolmentId() + " does not belong to batch " + id);
            }
            if (e.getStatus() == EnrolmentStatus.WITHDRAWN) {
                throw new ConflictException("Attendance cannot be updated for withdrawn enrolment " + e.getEnrolmentId());
            }
            e.setAttendancePercentage(updates.get(e.getEnrolmentId()).setScale(2, RoundingMode.HALF_UP));
        }
        enrolmentRepository.flush();
        return attendance(id);
    }

    public BatchSummaryResponse summary(Long id) {
        Batch batch = findBatch(id);
        Map<EnrolmentStatus, Long> counts = countsFor(List.of(id)).getOrDefault(id, Map.of());
        long enrolled = counts.getOrDefault(EnrolmentStatus.ENROLLED, 0L);
        long waitlisted = counts.getOrDefault(EnrolmentStatus.WAITLISTED, 0L);
        long completed = counts.getOrDefault(EnrolmentStatus.COMPLETED, 0L);
        long withdrawn = counts.getOrDefault(EnrolmentStatus.WITHDRAWN, 0L);
        long total = enrolled + waitlisted + completed + withdrawn;
        BigDecimal occupancy = BigDecimal.valueOf(enrolled * 100.0 / batch.getCapacity()).setScale(2, RoundingMode.HALF_UP);

        // Average attendance only counts students who occupy a seat (ENROLLED or COMPLETED)
        List<Enrolment> attending = enrolmentRepository.findByBatchBatchIdAndStatusInOrderByStudentFullNameAsc(id, ATTENDING);
        BigDecimal avgAttendance = attending.isEmpty() ? BigDecimal.ZERO.setScale(2)
                : attending.stream().map(Enrolment::getAttendancePercentage)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .divide(BigDecimal.valueOf(attending.size()), 2, RoundingMode.HALF_UP);

        BatchResponse response = BatchResponse.from(batch, enrolled, waitlisted);
        return new BatchSummaryResponse(response, enrolled, waitlisted, completed, withdrawn, total,
                response.availableSeats(), occupancy, avgAttendance, batch.getStatus().acceptsEnrolments());
    }

    Batch findBatch(Long id) {
        return batchRepository.findWithDetailsById(id).orElseThrow(() -> new ResourceNotFoundException("Batch", id));
    }

    /** Returns enrolment counts per status for each of the given batch ids. */
    Map<Long, Map<EnrolmentStatus, Long>> countsFor(Collection<Long> batchIds) {
        Map<Long, Map<EnrolmentStatus, Long>> result = new HashMap<>();
        if (batchIds.isEmpty()) {
            return result;
        }
        for (Object[] row : enrolmentRepository.countByBatchAndStatus(batchIds)) {
            Long batchId = (Long) row[0];
            EnrolmentStatus status = (EnrolmentStatus) row[1];
            Long count = (Long) row[2];
            result.computeIfAbsent(batchId, k -> new EnumMap<>(EnrolmentStatus.class)).put(status, count);
        }
        return result;
    }

    BatchResponse toResponse(Batch batch, Map<Long, Map<EnrolmentStatus, Long>> counts) {
        Map<EnrolmentStatus, Long> c = counts.getOrDefault(batch.getBatchId(), Map.of());
        return BatchResponse.from(batch,
                c.getOrDefault(EnrolmentStatus.ENROLLED, 0L),
                c.getOrDefault(EnrolmentStatus.WAITLISTED, 0L));
    }

    private void validateDates(BatchRequest request) {
        if (request.startDate().isAfter(request.endDate())) {
            throw new BadRequestException("endDate", "Start date cannot be after end date");
        }
    }

    private void requireActive(Course course, Trainer trainer) {
        if (!course.isActive()) {
            throw new ConflictException("Course '" + course.getCourseCode() + "' is inactive and cannot be assigned to a new batch");
        }
        if (!trainer.isActive()) {
            throw new ConflictException("Trainer '" + trainer.getTrainerCode() + "' is inactive and cannot be assigned to a new batch");
        }
    }

    private void applySchedule(Batch batch, BatchRequest r) {
        batch.setStartDate(r.startDate());
        batch.setEndDate(r.endDate());
        batch.setMode(r.mode());
        batch.setCapacity(r.capacity());
    }
}
