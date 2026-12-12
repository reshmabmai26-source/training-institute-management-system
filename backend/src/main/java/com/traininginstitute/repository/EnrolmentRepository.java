package com.traininginstitute.repository;

import com.traininginstitute.entity.Enrolment;
import com.traininginstitute.entity.EnrolmentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface EnrolmentRepository extends JpaRepository<Enrolment, Long>, JpaSpecificationExecutor<Enrolment> {

    @Override
    @EntityGraph(attributePaths = {"student", "batch", "batch.course"})
    Page<Enrolment> findAll(Specification<Enrolment> spec, Pageable pageable);

    @EntityGraph(attributePaths = {"student", "batch", "batch.course", "batch.trainer"})
    @Query("select e from Enrolment e where e.enrolmentId = :id")
    Optional<Enrolment> findWithDetailsById(@Param("id") Long id);

    @EntityGraph(attributePaths = {"student", "batch", "batch.course"})
    List<Enrolment> findByBatchBatchIdOrderByStudentFullNameAsc(Long batchId);

    @EntityGraph(attributePaths = {"student", "batch", "batch.course"})
    List<Enrolment> findByBatchBatchIdAndStatusInOrderByStudentFullNameAsc(Long batchId, Collection<EnrolmentStatus> statuses);

    @EntityGraph(attributePaths = {"student", "batch", "batch.course"})
    List<Enrolment> findTop5ByOrderByEnrolmentDateDescEnrolmentIdDesc();

    long countByBatchBatchIdAndStatus(Long batchId, EnrolmentStatus status);

    long countByBatchBatchIdAndStatusAndEnrolmentIdNot(Long batchId, EnrolmentStatus status, Long enrolmentId);

    long countByStatus(EnrolmentStatus status);

    long countByStatusIn(Collection<EnrolmentStatus> statuses);

    long countByBatchBatchId(Long batchId);

    long countByStudentStudentId(Long studentId);

    boolean existsByStudentStudentId(Long studentId);

    boolean existsByBatchBatchId(Long batchId);

    boolean existsByStudentStudentIdAndBatchBatchIdAndStatusIn(
            Long studentId, Long batchId, Collection<EnrolmentStatus> statuses);

    boolean existsByStudentStudentIdAndBatchBatchIdAndStatusInAndEnrolmentIdNot(
            Long studentId, Long batchId, Collection<EnrolmentStatus> statuses, Long enrolmentId);

    /** Returns rows of [batchId, status, count] for the given batches. */
    @Query("select e.batch.batchId, e.status, count(e) from Enrolment e "
            + "where e.batch.batchId in :batchIds group by e.batch.batchId, e.status")
    List<Object[]> countByBatchAndStatus(@Param("batchIds") Collection<Long> batchIds);

    /** Returns rows of [status, count] across all enrolments. */
    @Query("select e.status, count(e) from Enrolment e group by e.status")
    List<Object[]> countGroupedByStatus();
}
