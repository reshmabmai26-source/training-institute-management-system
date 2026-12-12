package com.traininginstitute.dto;

import com.traininginstitute.entity.EnrolmentStatus;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

public record EnrolmentRequest(
        @NotNull(message = "Student is required")
        Long studentId,

        @NotNull(message = "Batch is required")
        Long batchId,

        @PastOrPresent(message = "Enrolment date cannot be in the future")
        LocalDate enrolmentDate,

        EnrolmentStatus status,

        @DecimalMin(value = "0.0", message = "Attendance percentage must be between 0 and 100")
        @DecimalMax(value = "100.0", message = "Attendance percentage must be between 0 and 100")
        @Digits(integer = 3, fraction = 2, message = "Attendance percentage can have at most 2 decimal places")
        BigDecimal attendancePercentage,

        @Size(max = 500, message = "Remarks must be at most 500 characters")
        String remarks) {
}
