package com.traininginstitute.dto;

import com.traininginstitute.entity.Trainer;

public record TrainerResponse(
        Long trainerId,
        String trainerCode,
        String fullName,
        String email,
        String phone,
        String expertise,
        boolean active,
        long batchCount) {

    public static TrainerResponse from(Trainer t, long batchCount) {
        return new TrainerResponse(t.getTrainerId(), t.getTrainerCode(), t.getFullName(), t.getEmail(),
                t.getPhone(), t.getExpertise(), t.isActive(), batchCount);
    }
}
