package com.traininginstitute.api;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class StudentApiTest extends AbstractApiTest {

    @Test
    @DisplayName("POST /api/students creates a student and returns 201")
    void createStudentReturns201() throws Exception {
        postJson("/api/students", studentBody())
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.studentId").isNumber())
                .andExpect(jsonPath("$.status").value("ACTIVE"));
    }

    @Test
    @DisplayName("Invalid phone number is rejected with 400")
    void invalidPhone() throws Exception {
        Map<String, Object> body = studentBody();
        body.put("phone", "12ab");
        postJson("/api/students", body)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.phone").exists());
    }

    @Test
    @DisplayName("Invalid student status is rejected with 400")
    void invalidStatus() throws Exception {
        Map<String, Object> body = studentBody();
        body.put("status", "ON_HOLIDAY");
        postJson("/api/students", body).andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("Future registration date is rejected with 400")
    void futureRegistrationDate() throws Exception {
        Map<String, Object> body = studentBody();
        body.put("registrationDate", LocalDate.now().plusDays(3).toString());
        postJson("/api/students", body)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.registrationDate").exists());
    }

    @Test
    @DisplayName("Duplicate student email is rejected with 409")
    void duplicateEmail() throws Exception {
        Map<String, Object> body = studentBody();
        postJson("/api/students", body).andExpect(status().isCreated());
        body.put("studentCode", "S-OTHER-" + next());
        postJson("/api/students", body).andExpect(status().isConflict());
    }

    @Test
    @DisplayName("Student with enrolments cannot be deleted (409); status can be updated instead")
    void deleteRestriction() throws Exception {
        long studentId = createStudent();
        enrolOk(studentId, createBatch(5));
        mockMvc.perform(delete("/api/students/" + studentId)).andExpect(status().isConflict());
        patchJson("/api/students/" + studentId + "/status", Map.of("status", "INACTIVE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("INACTIVE"));

        long free = createStudent();
        mockMvc.perform(delete("/api/students/" + free)).andExpect(status().isNoContent());
    }
}
