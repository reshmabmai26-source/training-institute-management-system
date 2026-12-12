package com.traininginstitute.dto;

import com.traininginstitute.entity.Course;

import java.math.BigDecimal;

public record CourseResponse(
        Long courseId,
        String courseCode,
        String title,
        String category,
        Integer durationHours,
        BigDecimal fee,
        String description,
        boolean active,
        long batchCount) {

    public static CourseResponse from(Course c, long batchCount) {
        return new CourseResponse(c.getCourseId(), c.getCourseCode(), c.getTitle(), c.getCategory(),
                c.getDurationHours(), c.getFee(), c.getDescription(), c.isActive(), batchCount);
    }
}
