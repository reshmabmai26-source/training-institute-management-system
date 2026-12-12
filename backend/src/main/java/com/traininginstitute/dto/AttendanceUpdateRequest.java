package com.traininginstitute.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record AttendanceUpdateRequest(
        @NotNull(message = "Attendance percentage is required")
        @DecimalMin(value = "0.0", message = "Attendance percentage must be between 0 and 100")
        @DecimalMax(value = "100.0", message = "Attendance percentage must be between 0 and 100")
        @Digits(integer = 3, fraction = 2, message = "Attendance percentage can have at most 2 decimal places")
        BigDecimal attendancePercentage) {
}
