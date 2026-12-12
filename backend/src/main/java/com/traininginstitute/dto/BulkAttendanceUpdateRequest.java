package com.traininginstitute.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.util.List;

/** Updates the attendance of several enrolments of one batch in a single transaction. */
public record BulkAttendanceUpdateRequest(
        @NotEmpty(message = "At least one attendance entry is required")
        List<@Valid Entry> entries) {

    public record Entry(
            @NotNull(message = "Enrolment id is required")
            Long enrolmentId,

            @NotNull(message = "Attendance percentage is required")
            @DecimalMin(value = "0.0", message = "Attendance percentage must be between 0 and 100")
            @DecimalMax(value = "100.0", message = "Attendance percentage must be between 0 and 100")
            @Digits(integer = 3, fraction = 2, message = "Attendance percentage can have at most 2 decimal places")
            BigDecimal attendancePercentage) {
    }
}
