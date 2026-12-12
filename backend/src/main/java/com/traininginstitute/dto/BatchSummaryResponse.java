package com.traininginstitute.dto;

import java.math.BigDecimal;

/** Capacity and attendance summary of a single batch. */
public record BatchSummaryResponse(
        BatchResponse batch,
        long enrolledCount,
        long waitlistedCount,
        long completedCount,
        long withdrawnCount,
        long totalEnrolments,
        long availableSeats,
        BigDecimal occupancyPercentage,
        BigDecimal averageAttendance,
        boolean acceptingEnrolments) {
}
