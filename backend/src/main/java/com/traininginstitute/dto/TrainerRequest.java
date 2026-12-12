package com.traininginstitute.dto;

import jakarta.validation.constraints.*;

public record TrainerRequest(
        @NotBlank(message = "Trainer code is required")
        @Size(max = 20, message = "Trainer code must be at most 20 characters")
        @Pattern(regexp = "^[A-Za-z0-9-]+$", message = "Trainer code may contain only letters, digits and hyphens")
        String trainerCode,

        @NotBlank(message = "Trainer name is required")
        @Size(min = 3, max = 120, message = "Trainer name must be between 3 and 120 characters")
        String fullName,

        @NotBlank(message = "Email is required")
        @Email(message = "Email must be a valid email address")
        @Size(max = 150, message = "Email must be at most 150 characters")
        String email,

        @Pattern(regexp = "^$|^\\+?[0-9]{10,15}$", message = "Phone must contain 10 to 15 digits, optionally starting with +")
        String phone,

        @Size(max = 255, message = "Expertise must be at most 255 characters")
        String expertise,

        Boolean active) {
}
