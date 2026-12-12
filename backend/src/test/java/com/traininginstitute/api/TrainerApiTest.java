package com.traininginstitute.api;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class TrainerApiTest extends AbstractApiTest {

    @Test
    @DisplayName("POST /api/trainers creates a trainer and returns 201")
    void createTrainerReturns201() throws Exception {
        postJson("/api/trainers", trainerBody())
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.trainerId").isNumber())
                .andExpect(jsonPath("$.active").value(true));
    }

    @Test
    @DisplayName("Invalid trainer email is rejected with 400")
    void invalidEmail() throws Exception {
        Map<String, Object> body = trainerBody();
        body.put("email", "not-an-email");
        postJson("/api/trainers", body)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.email").value("Email must be a valid email address"));
    }

    @Test
    @DisplayName("Duplicate trainer code is rejected with 409")
    void duplicateCode() throws Exception {
        Map<String, Object> body = trainerBody();
        postJson("/api/trainers", body).andExpect(status().isCreated());
        body.put("email", "other@test.example");
        postJson("/api/trainers", body).andExpect(status().isConflict());
    }

    @Test
    @DisplayName("Trainer with batches cannot be deleted (409)")
    void deleteRestriction() throws Exception {
        long trainerId = createTrainer();
        postJson("/api/batches", batchBody(createCourse(), trainerId, 10)).andExpect(status().isCreated());
        mockMvc.perform(delete("/api/trainers/" + trainerId)).andExpect(status().isConflict());

        long free = createTrainer();
        mockMvc.perform(delete("/api/trainers/" + free)).andExpect(status().isNoContent());
    }
}
