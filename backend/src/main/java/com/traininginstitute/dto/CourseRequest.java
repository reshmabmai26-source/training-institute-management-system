package com.traininginstitute.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record CourseRequest(
        @NotBlank(message = "Course code is required")
        @Size(max = 20, message = "Course code must be at most 20 characters")
        @Pattern(regexp = "^[A-Za-z0-9-]+$", message = "Course code may contain only letters, digits and hyphens")
        String courseCode,

        @NotBlank(message = "Course title is required")
        @Size(min = 3, max = 150, message = "Course title must be between 3 and 150 characters")
        String title,

        @Size(max = 80, message = "Category must be at most 80 characters")
        String category,

        @NotNull(message = "Duration is required")
        @Positive(message = "Duration must be a positive number of hours")
        @Max(value = 2000, message = "Duration cannot exceed 2000 hours")
        Integer durationHours,

        @NotNull(message = "Fee is required")
        @DecimalMin(value = "0.00", message = "Fee cannot be negative")
        @Digits(integer = 8, fraction = 2, message = "Fee must have at most 8 digits and 2 decimal places")
        BigDecimal fee,

        @Size(max = 1000, message = "Description must be at most 1000 characters")
        String description,

        Boolean active) {
}
