package com.traininginstitute.dto;

import com.traininginstitute.entity.StudentStatus;
import jakarta.validation.constraints.NotNull;

public record StudentStatusRequest(
        @NotNull(message = "Status is required")
        StudentStatus status) {
}
