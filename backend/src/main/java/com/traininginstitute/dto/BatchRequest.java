package com.traininginstitute.dto;

import com.traininginstitute.entity.BatchMode;
import com.traininginstitute.entity.BatchStatus;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record BatchRequest(
        @NotBlank(message = "Batch code is required")
        @Size(max = 30, message = "Batch code must be at most 30 characters")
        @Pattern(regexp = "^[A-Za-z0-9-]+$", message = "Batch code may contain only letters, digits and hyphens")
        String batchCode,

        @NotNull(message = "Course is required")
        Long courseId,

        @NotNull(message = "Trainer is required")
        Long trainerId,

        @NotNull(message = "Start date is required")
        LocalDate startDate,

        @NotNull(message = "End date is required")
        LocalDate endDate,

        @NotNull(message = "Mode is required")
        BatchMode mode,

        @NotNull(message = "Capacity is required")
        @Positive(message = "Capacity must be greater than zero")
        @Max(value = 500, message = "Capacity cannot exceed 500")
        Integer capacity,

        BatchStatus status) {
}
