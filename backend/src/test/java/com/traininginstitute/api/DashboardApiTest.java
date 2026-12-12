package com.traininginstitute.api;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class DashboardApiTest extends AbstractApiTest {

    @Test
    @DisplayName("GET /api/dashboard/summary returns live counts")
    void summary() throws Exception {
        long batchId = createBatch(4);
        enrolOk(createStudent(), batchId);
        mockMvc.perform(get("/api/dashboard/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalCourses").value(1))
                .andExpect(jsonPath("$.totalBatches").value(1))
                .andExpect(jsonPath("$.runningBatches").value(1))
                .andExpect(jsonPath("$.activeEnrolments").value(1))
                .andExpect(jsonPath("$.availableSeats").value(3))
                .andExpect(jsonPath("$.enrolmentStatusCounts.ENROLLED").value(1))
                .andExpect(jsonPath("$.recentEnrolments.length()").value(1));
    }

    @Test
    @DisplayName("Unknown resource id returns 404 with a JSON error body")
    void notFound() throws Exception {
        mockMvc.perform(get("/api/courses/123456"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Course with id 123456 was not found"));
    }
}
