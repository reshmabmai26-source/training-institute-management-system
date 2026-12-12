package com.traininginstitute.dto;

import com.traininginstitute.entity.BatchStatus;
import com.traininginstitute.entity.Enrolment;
import com.traininginstitute.entity.EnrolmentStatus;

import java.math.BigDecimal;
import java.time.LocalDate;

public record EnrolmentResponse(
        Long enrolmentId,
        Long studentId,
        String studentCode,
        String studentName,
        String studentEmail,
        Long batchId,
        String batchCode,
        String courseTitle,
        BatchStatus batchStatus,
        LocalDate enrolmentDate,
        EnrolmentStatus status,
        BigDecimal attendancePercentage,
        String remarks) {

    public static EnrolmentResponse from(Enrolment e) {
        return new EnrolmentResponse(e.getEnrolmentId(),
                e.getStudent().getStudentId(), e.getStudent().getStudentCode(),
                e.getStudent().getFullName(), e.getStudent().getEmail(),
                e.getBatch().getBatchId(), e.getBatch().getBatchCode(),
                e.getBatch().getCourse().getTitle(), e.getBatch().getStatus(),
                e.getEnrolmentDate(), e.getStatus(), e.getAttendancePercentage(), e.getRemarks());
    }
}
