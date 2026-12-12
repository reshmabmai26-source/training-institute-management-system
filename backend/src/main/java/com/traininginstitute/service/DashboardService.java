package com.traininginstitute.service;

import com.traininginstitute.dto.BatchResponse;
import com.traininginstitute.dto.DashboardSummaryResponse;
import com.traininginstitute.dto.EnrolmentResponse;
import com.traininginstitute.entity.*;
import com.traininginstitute.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private static final Set<BatchStatus> OPEN_STATUSES = EnumSet.of(BatchStatus.SCHEDULED, BatchStatus.RUNNING);

    private final CourseRepository courseRepository;
    private final TrainerRepository trainerRepository;
    private final StudentRepository studentRepository;
    private final BatchRepository batchRepository;
    private final EnrolmentRepository enrolmentRepository;
    private final BatchService batchService;

    public DashboardService(CourseRepository courseRepository, TrainerRepository trainerRepository,
                            StudentRepository studentRepository, BatchRepository batchRepository,
                            EnrolmentRepository enrolmentRepository, BatchService batchService) {
        this.courseRepository = courseRepository;
        this.trainerRepository = trainerRepository;
        this.studentRepository = studentRepository;
        this.batchRepository = batchRepository;
        this.enrolmentRepository = enrolmentRepository;
        this.batchService = batchService;
    }

    public DashboardSummaryResponse summary() {
        Map<String, Long> enrolmentCounts = new LinkedHashMap<>();
        for (EnrolmentStatus s : EnrolmentStatus.values()) {
            enrolmentCounts.put(s.name(), 0L);
        }
        for (Object[] row : enrolmentRepository.countGroupedByStatus()) {
            enrolmentCounts.put(((EnrolmentStatus) row[0]).name(), (Long) row[1]);
        }

        Map<String, Long> batchCounts = new LinkedHashMap<>();
        for (BatchStatus s : BatchStatus.values()) {
            batchCounts.put(s.name(), batchRepository.countByStatus(s));
        }

        // Available seats = capacity minus ENROLLED students across scheduled and running batches
        List<Batch> openBatches = batchRepository.findByStatusIn(OPEN_STATUSES);
        Map<Long, Map<EnrolmentStatus, Long>> counts =
                batchService.countsFor(openBatches.stream().map(Batch::getBatchId).toList());
        long availableSeats = openBatches.stream().mapToLong(b -> {
            long enrolled = counts.getOrDefault(b.getBatchId(), Map.of()).getOrDefault(EnrolmentStatus.ENROLLED, 0L);
            return Math.max(0, b.getCapacity() - enrolled);
        }).sum();

        List<Batch> upcoming = batchRepository
                .findTop5ByStartDateGreaterThanEqualAndStatusInOrderByStartDateAsc(LocalDate.now(), OPEN_STATUSES);
        Map<Long, Map<EnrolmentStatus, Long>> upcomingCounts =
                batchService.countsFor(upcoming.stream().map(Batch::getBatchId).toList());
        List<BatchResponse> upcomingBatches = upcoming.stream()
                .map(b -> batchService.toResponse(b, upcomingCounts)).toList();

        List<EnrolmentResponse> recent = enrolmentRepository.findTop5ByOrderByEnrolmentDateDescEnrolmentIdDesc()
                .stream().map(EnrolmentResponse::from).toList();

        return new DashboardSummaryResponse(
                courseRepository.count(),
                courseRepository.countByActiveTrue(),
                trainerRepository.count(),
                trainerRepository.countByActiveTrue(),
                studentRepository.count(),
                studentRepository.countByStatus(StudentStatus.ACTIVE),
                batchRepository.count(),
                batchCounts.get(BatchStatus.RUNNING.name()),
                batchCounts.get(BatchStatus.SCHEDULED.name()),
                batchCounts.get(BatchStatus.COMPLETED.name()),
                batchCounts.get(BatchStatus.CANCELLED.name()),
                enrolmentRepository.countByStatusIn(EnrolmentStatus.ACTIVE_STATUSES),
                availableSeats,
                enrolmentCounts,
                batchCounts,
                upcomingBatches,
                recent);
    }
}
