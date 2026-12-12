package com.traininginstitute.dto;

import com.traininginstitute.entity.Student;
import com.traininginstitute.entity.StudentStatus;

import java.time.LocalDate;

public record StudentResponse(
        Long studentId,
        String studentCode,
        String fullName,
        String email,
        String phone,
        String qualification,
        LocalDate registrationDate,
        StudentStatus status,
        long enrolmentCount) {

    public static StudentResponse from(Student s, long enrolmentCount) {
        return new StudentResponse(s.getStudentId(), s.getStudentCode(), s.getFullName(), s.getEmail(),
                s.getPhone(), s.getQualification(), s.getRegistrationDate(), s.getStatus(), enrolmentCount);
    }
}
