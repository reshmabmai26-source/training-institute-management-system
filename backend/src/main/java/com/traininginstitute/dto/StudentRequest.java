package com.traininginstitute.dto;

import com.traininginstitute.entity.StudentStatus;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record StudentRequest(
        @NotBlank(message = "Student code is required")
        @Size(max = 20, message = "Student code must be at most 20 characters")
        @Pattern(regexp = "^[A-Za-z0-9-]+$", message = "Student code may contain only letters, digits and hyphens")
        String studentCode,

        @NotBlank(message = "Student name is required")
        @Size(min = 3, max = 120, message = "Student name must be between 3 and 120 characters")
        String fullName,

        @NotBlank(message = "Email is required")
        @Email(message = "Email must be a valid email address")
        @Size(max = 150, message = "Email must be at most 150 characters")
        String email,

        @NotBlank(message = "Phone is required")
        @Pattern(regexp = "^\\+?[0-9]{10,15}$", message = "Phone must contain 10 to 15 digits, optionally starting with +")
        String phone,

        @Size(max = 120, message = "Qualification must be at most 120 characters")
        String qualification,

        @PastOrPresent(message = "Registration date cannot be in the future")
        LocalDate registrationDate,

        StudentStatus status) {
}
