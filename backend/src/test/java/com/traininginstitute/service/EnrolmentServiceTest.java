package com.traininginstitute.service;

import com.traininginstitute.dto.EnrolmentRequest;
import com.traininginstitute.entity.*;
import com.traininginstitute.exception.BadRequestException;
import com.traininginstitute.exception.ConflictException;
import com.traininginstitute.repository.BatchRepository;
import com.traininginstitute.repository.EnrolmentRepository;
import com.traininginstitute.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

/** Unit tests of the enrolment capacity rules, with repositories mocked. */
@ExtendWith(MockitoExtension.class)
class EnrolmentServiceTest {

    @Mock
    private EnrolmentRepository enrolmentRepository;
    @Mock
    private StudentRepository studentRepository;
    @Mock
    private BatchRepository batchRepository;
    @InjectMocks
    private EnrolmentService enrolmentService;

    private Batch batch;
    private Student student;

    @BeforeEach
    void setUp() {
        Course course = new Course();
        course.setCourseId(1L);
        course.setTitle("Java");
        batch = new Batch();
        batch.setBatchId(10L);
        batch.setBatchCode("B-10");
        batch.setCourse(course);
        batch.setCapacity(2);
        batch.setStatus(BatchStatus.RUNNING);
        batch.setStartDate(LocalDate.now().minusDays(5));
        batch.setEndDate(LocalDate.now().plusDays(30));
        student = new Student();
        student.setStudentId(20L);
        student.setFullName("Test Student");
        student.setStatus(StudentStatus.ACTIVE);
    }

    private void stubLookups() {
        when(batchRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(batch));
        when(studentRepository.findById(20L)).thenReturn(Optional.of(student));
    }

    @Test
    @DisplayName("ENROLLED request is rejected when enrolled count equals capacity")
    void rejectsWhenFull() {
        stubLookups();
        when(enrolmentRepository.existsByStudentStudentIdAndBatchBatchIdAndStatusIn(eq(20L), eq(10L), anyCollection()))
                .thenReturn(false);
        when(enrolmentRepository.countByBatchBatchIdAndStatus(10L, EnrolmentStatus.ENROLLED)).thenReturn(2L);

        assertThatThrownBy(() -> enrolmentService.create(
                new EnrolmentRequest(20L, 10L, LocalDate.now(), EnrolmentStatus.ENROLLED, null, null)))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("is full");
        verify(enrolmentRepository, never()).save(any());
    }

    @Test
    @DisplayName("WAITLISTED request skips the capacity check")
    void waitlistSkipsCapacity() {
        stubLookups();
        when(enrolmentRepository.existsByStudentStudentIdAndBatchBatchIdAndStatusIn(eq(20L), eq(10L), anyCollection()))
                .thenReturn(false);
        when(enrolmentRepository.save(any(Enrolment.class))).thenAnswer(inv -> {
            Enrolment e = inv.getArgument(0);
            e.setEnrolmentId(99L);
            return e;
        });

        var response = enrolmentService.create(
                new EnrolmentRequest(20L, 10L, LocalDate.now(), EnrolmentStatus.WAITLISTED, null, null));

        assertThat(response.status()).isEqualTo(EnrolmentStatus.WAITLISTED);
        assertThat(response.attendancePercentage()).isEqualByComparingTo(BigDecimal.ZERO);
        verify(enrolmentRepository, never()).countByBatchBatchIdAndStatus(any(), any());
    }

    @Test
    @DisplayName("Duplicate active enrolment is rejected")
    void rejectsDuplicate() {
        stubLookups();
        when(enrolmentRepository.existsByStudentStudentIdAndBatchBatchIdAndStatusIn(eq(20L), eq(10L), anyCollection()))
                .thenReturn(true);
        assertThatThrownBy(() -> enrolmentService.create(
                new EnrolmentRequest(20L, 10L, null, null, null, null)))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("already has an active enrolment");
    }

    @Test
    @DisplayName("A new enrolment cannot start as COMPLETED or WITHDRAWN")
    void rejectsInvalidInitialStatus() {
        stubLookups();
        assertThatThrownBy(() -> enrolmentService.create(
                new EnrolmentRequest(20L, 10L, null, EnrolmentStatus.COMPLETED, null, null)))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    @DisplayName("Completed batch does not accept enrolments")
    void rejectsCompletedBatch() {
        batch.setStatus(BatchStatus.COMPLETED);
        stubLookups();
        assertThatThrownBy(() -> enrolmentService.create(
                new EnrolmentRequest(20L, 10L, null, null, null, null)))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("not accepting enrolments");
    }
}
