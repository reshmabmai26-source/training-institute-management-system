package com.traininginstitute.api;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class BatchApiTest extends AbstractApiTest {

    @Test
    @DisplayName("POST /api/batches creates a batch showing course and trainer names")
    void createBatchReturns201() throws Exception {
        postJson("/api/batches", batchBody(createCourse(), createTrainer(), 20))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.courseTitle").value("Spring Boot Essentials"))
                .andExpect(jsonPath("$.trainerName").exists())
                .andExpect(jsonPath("$.availableSeats").value(20));
    }

    @Test
    @DisplayName("Start date after end date is rejected with 400")
    void invalidDates() throws Exception {
        Map<String, Object> body = batchBody(createCourse(), createTrainer(), 20);
        body.put("startDate", LocalDate.now().plusDays(30).toString());
        body.put("endDate", LocalDate.now().plusDays(1).toString());
        postJson("/api/batches", body)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Start date cannot be after end date"));
    }

    @Test
    @DisplayName("Capacity of zero is rejected with 400")
    void invalidCapacity() throws Exception {
        postJson("/api/batches", batchBody(createCourse(), createTrainer(), 0))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.capacity").value("Capacity must be greater than zero"));
    }

    @Test
    @DisplayName("Non-existent course returns 404")
    void missingCourse() throws Exception {
        postJson("/api/batches", batchBody(999999, createTrainer(), 10)).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Inactive course or trainer cannot be assigned to a new batch (409)")
    void inactiveCourseOrTrainer() throws Exception {
        long courseId = createCourse();
        long trainerId = createTrainer();
        patchJson("/api/courses/" + courseId + "/status", Map.of("active", false)).andExpect(status().isOk());
        postJson("/api/batches", batchBody(courseId, trainerId, 10)).andExpect(status().isConflict());

        long activeCourse = createCourse();
        patchJson("/api/trainers/" + trainerId + "/status", Map.of("active", false)).andExpect(status().isOk());
        postJson("/api/batches", batchBody(activeCourse, trainerId, 10)).andExpect(status().isConflict());
    }

    @Test
    @DisplayName("Batch with enrolments cannot be deleted (409) but can be cancelled")
    void deleteRestrictionAndCancel() throws Exception {
        long batchId = createBatch(10);
        enrolOk(createStudent(), batchId);
        mockMvc.perform(delete("/api/batches/" + batchId)).andExpect(status().isConflict());
        mockMvc.perform(patch("/api/batches/" + batchId + "/cancel"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        long empty = createBatch(10);
        mockMvc.perform(delete("/api/batches/" + empty)).andExpect(status().isNoContent());
    }

    @Test
    @DisplayName("Capacity cannot be reduced below the number of enrolled students (409)")
    void capacityBelowEnrolled() throws Exception {
        long courseId = createCourse();
        long trainerId = createTrainer();
        Map<String, Object> body = batchBody(courseId, trainerId, 3);
        long batchId = read(postJson("/api/batches", body).andExpect(status().isCreated())).get("batchId").asLong();
        enrolOk(createStudent(), batchId);
        enrolOk(createStudent(), batchId);
        body.put("capacity", 1);
        putJson("/api/batches/" + batchId, body).andExpect(status().isConflict());
        body.put("capacity", 2);
        putJson("/api/batches/" + batchId, body).andExpect(status().isOk());
    }

    @Test
    @DisplayName("Roster, summary and attendance endpoints report counts and seats")
    void rosterAndSummary() throws Exception {
        long batchId = createBatch(2);
        enrolOk(createStudent(), batchId);
        enrol(createStudent(), batchId, "WAITLISTED").andExpect(status().isCreated());

        mockMvc.perform(get("/api/batches/" + batchId + "/roster"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));
        mockMvc.perform(get("/api/batches/" + batchId + "/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.enrolledCount").value(1))
                .andExpect(jsonPath("$.waitlistedCount").value(1))
                .andExpect(jsonPath("$.availableSeats").value(1));
        // Attendance lists only students holding a seat (the waitlisted student is excluded)
        mockMvc.perform(get("/api/batches/" + batchId + "/attendance"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    @DisplayName("Batch list supports filtering by status and search")
    void listFilter() throws Exception {
        createBatch(5);
        mockMvc.perform(get("/api/batches").param("status", "RUNNING").param("search", "spring"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].status").value("RUNNING"));
        mockMvc.perform(get("/api/batches").param("status", "NOT_A_STATUS"))
                .andExpect(status().isBadRequest());
    }
}
