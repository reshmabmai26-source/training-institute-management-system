package com.traininginstitute.api;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class CourseApiTest extends AbstractApiTest {

    @Test
    @DisplayName("POST /api/courses creates a course and returns 201")
    void createCourseReturns201() throws Exception {
        Map<String, Object> body = courseBody();
        body.put("courseCode", "spring-101");
        postJson("/api/courses", body)
                .andExpect(status().isCreated())
                .andExpect(header().exists("Location"))
                .andExpect(jsonPath("$.courseId").isNumber())
                .andExpect(jsonPath("$.courseCode").value("SPRING-101"))
                .andExpect(jsonPath("$.active").value(true));
    }

    @Test
    @DisplayName("Duplicate course code is rejected with 409")
    void duplicateCourseCode() throws Exception {
        Map<String, Object> body = courseBody();
        postJson("/api/courses", body).andExpect(status().isCreated());
        postJson("/api/courses", body)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("already exists")));
    }

    @Test
    @DisplayName("Negative fee, zero duration and missing title are rejected with 400")
    void invalidNumericValues() throws Exception {
        Map<String, Object> body = courseBody();
        body.put("fee", -1);
        body.put("durationHours", 0);
        body.put("title", "");
        postJson("/api/courses", body)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.fee").value("Fee cannot be negative"))
                .andExpect(jsonPath("$.fieldErrors.durationHours").exists())
                .andExpect(jsonPath("$.fieldErrors.title").exists());
    }

    @Test
    @DisplayName("Course with batches cannot be deleted (409); course without batches can (204)")
    void deleteRestrictions() throws Exception {
        long courseId = createCourse();
        postJson("/api/batches", batchBody(courseId, createTrainer(), 10)).andExpect(status().isCreated());
        mockMvc.perform(delete("/api/courses/" + courseId)).andExpect(status().isConflict());

        long free = createCourse();
        mockMvc.perform(delete("/api/courses/" + free)).andExpect(status().isNoContent());
        mockMvc.perform(get("/api/courses/" + free)).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Course can be deactivated through PATCH /status and searched")
    void deactivateAndSearch() throws Exception {
        long id = createCourse();
        patchJson("/api/courses/" + id + "/status", Map.of("active", false))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false));
        mockMvc.perform(get("/api/courses").param("search", "spring boot").param("active", "false"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1));
    }

    @Test
    @DisplayName("PUT /api/courses/{id} updates a course")
    void updateCourse() throws Exception {
        long id = createCourse();
        Map<String, Object> body = courseBody();
        body.put("title", "Updated Title");
        putJson("/api/courses/" + id, body)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Updated Title"));
    }
}
