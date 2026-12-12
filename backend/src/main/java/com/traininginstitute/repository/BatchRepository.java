package com.traininginstitute.repository;

import com.traininginstitute.entity.Batch;
import com.traininginstitute.entity.BatchStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface BatchRepository extends JpaRepository<Batch, Long>, JpaSpecificationExecutor<Batch> {

    @Override
    @EntityGraph(attributePaths = {"course", "trainer"})
    Page<Batch> findAll(Specification<Batch> spec, Pageable pageable);

    @EntityGraph(attributePaths = {"course", "trainer"})
    @Query("select b from Batch b where b.batchId = :id")
    Optional<Batch> findWithDetailsById(@Param("id") Long id);

    /** Locks the batch row so that concurrent enrolments cannot exceed capacity. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select b from Batch b where b.batchId = :id")
    Optional<Batch> findByIdForUpdate(@Param("id") Long id);

    boolean existsByBatchCodeIgnoreCase(String batchCode);

    boolean existsByBatchCodeIgnoreCaseAndBatchIdNot(String batchCode, Long batchId);

    boolean existsByCourseCourseId(Long courseId);

    boolean existsByTrainerTrainerId(Long trainerId);

    long countByCourseCourseId(Long courseId);

    long countByTrainerTrainerId(Long trainerId);

    long countByStatus(BatchStatus status);

    List<Batch> findByStatusIn(Collection<BatchStatus> statuses);

    @EntityGraph(attributePaths = {"course", "trainer"})
    List<Batch> findTop5ByStartDateGreaterThanEqualAndStatusInOrderByStartDateAsc(
            LocalDate date, Collection<BatchStatus> statuses);
}
