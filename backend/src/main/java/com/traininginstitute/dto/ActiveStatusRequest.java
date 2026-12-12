package com.traininginstitute.dto;

import jakarta.validation.constraints.NotNull;

public record ActiveStatusRequest(
        @NotNull(message = "Active flag is required")
        Boolean active) {
}
