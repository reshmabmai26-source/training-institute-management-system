package com.traininginstitute.dto;

import com.traininginstitute.entity.Batch;
import com.traininginstitute.entity.BatchMode;
import com.traininginstitute.entity.BatchStatus;

import java.time.LocalDate;

public record BatchResponse(
        Long batchId,
        String batchCode,
        Long courseId,
        String courseCode,
        String courseTitle,
        Long trainerId,
        String trainerCode,
        String trainerName,
        LocalDate startDate,
        LocalDate endDate,
        BatchMode mode,
        Integer capacity,
        BatchStatus status,
        long enrolledCount,
        long waitlistedCount,
        long availableSeats) {

    public static BatchResponse from(Batch b, long enrolledCount, long waitlistedCount) {
        long available = Math.max(0, b.getCapacity() - enrolledCount);
        return new BatchResponse(b.getBatchId(), b.getBatchCode(),
                b.getCourse().getCourseId(), b.getCourse().getCourseCode(), b.getCourse().getTitle(),
                b.getTrainer().getTrainerId(), b.getTrainer().getTrainerCode(), b.getTrainer().getFullName(),
                b.getStartDate(), b.getEndDate(), b.getMode(), b.getCapacity(), b.getStatus(),
                enrolledCount, waitlistedCount, available);
    }
}
