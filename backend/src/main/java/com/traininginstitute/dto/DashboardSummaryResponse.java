package com.traininginstitute.dto;

import java.util.List;
import java.util.Map;

public record DashboardSummaryResponse(
        long totalCourses,
        long activeCourses,
        long totalTrainers,
        long activeTrainers,
        long totalStudents,
        long activeStudents,
        long totalBatches,
        long runningBatches,
        long scheduledBatches,
        long completedBatches,
        long cancelledBatches,
        long activeEnrolments,
        long availableSeats,
        Map<String, Long> enrolmentStatusCounts,
        Map<String, Long> batchStatusCounts,
        List<BatchResponse> upcomingBatches,
        List<EnrolmentResponse> recentEnrolments) {
}
