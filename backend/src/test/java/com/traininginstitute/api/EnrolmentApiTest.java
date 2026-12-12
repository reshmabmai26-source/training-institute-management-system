package com.traininginstitute.api;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class EnrolmentApiTest extends AbstractApiTest {

    @Test
    @DisplayName("POST /api/enrolments enrols a student and returns 201")
    void createEnrolment() throws Exception {
        long batchId = createBatch(5);
        enrol(createStudent(), batchId, null)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("ENROLLED"))
                .andExpect(jsonPath("$.studentName").exists())
                .andExpect(jsonPath("$.batchCode").exists());
        mockMvc.perform(get("/api/batches/" + batchId)).andExpect(jsonPath("$.enrolledCount").value(1));
    }

    @Test
    @DisplayName("Duplicate active enrolment is rejected with 409")
    void duplicateEnrolment() throws Exception {
        long batchId = createBatch(5);
        long studentId = createStudent();
        enrolOk(studentId, batchId);
        enrol(studentId, batchId, null)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(containsString("already has an active enrolment")));
        enrol(studentId, batchId, "WAITLISTED").andExpect(status().isConflict());
    }

    @Test
    @DisplayName("Enrolment into a full batch is rejected with 409")
    void fullBatch() throws Exception {
        long batchId = createBatch(2);
        enrolOk(createStudent(), batchId);
        enrolOk(createStudent(), batchId);
        enrol(createStudent(), batchId, "ENROLLED")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(containsString("is full")));
    }

    @Test
    @DisplayName("Explicit WAITLISTED enrolment is accepted for a full batch without using a seat")
    void waitlistedEnrolment() throws Exception {
        long batchId = createBatch(1);
        enrolOk(createStudent(), batchId);
        enrol(createStudent(), batchId, "WAITLISTED")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("WAITLISTED"));
        mockMvc.perform(get("/api/batches/" + batchId + "/summary"))
                .andExpect(jsonPath("$.enrolledCount").value(1))
                .andExpect(jsonPath("$.waitlistedCount").value(1))
                .andExpect(jsonPath("$.availableSeats").value(0));
    }

    @Test
    @DisplayName("Withdrawal frees a seat so another student can enrol; repeat withdrawal is 409")
    void withdrawal() throws Exception {
        long batchId = createBatch(1);
        long enrolmentId = enrolOk(createStudent(), batchId);
        long waiting = createStudent();
        enrol(waiting, batchId, null).andExpect(status().isConflict());

        mockMvc.perform(patch("/api/enrolments/" + enrolmentId + "/withdraw"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("WITHDRAWN"));
        mockMvc.perform(get("/api/batches/" + batchId)).andExpect(jsonPath("$.availableSeats").value(1));
        enrol(waiting, batchId, null).andExpect(status().isCreated());
        mockMvc.perform(patch("/api/enrolments/" + enrolmentId + "/withdraw")).andExpect(status().isConflict());
    }

    @Test
    @DisplayName("Student may re-enrol in the same batch after withdrawing")
    void reEnrolAfterWithdrawal() throws Exception {
        long batchId = createBatch(5);
        long studentId = createStudent();
        long enrolmentId = enrolOk(studentId, batchId);
        mockMvc.perform(patch("/api/enrolments/" + enrolmentId + "/withdraw")).andExpect(status().isOk());
        enrol(studentId, batchId, null).andExpect(status().isCreated());
    }

    @Test
    @DisplayName("Attendance outside 0-100 is rejected with 400; valid value is saved")
    void attendanceValidation() throws Exception {
        long batchId = createBatch(5);
        long enrolmentId = enrolOk(createStudent(), batchId);
        patchJson("/api/enrolments/" + enrolmentId + "/attendance", Map.of("attendancePercentage", 101))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.attendancePercentage").value("Attendance percentage must be between 0 and 100"));
        patchJson("/api/enrolments/" + enrolmentId + "/attendance", Map.of("attendancePercentage", -1))
                .andExpect(status().isBadRequest());
        patchJson("/api/enrolments/" + enrolmentId + "/attendance", Map.of("attendancePercentage", 87.5))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.attendancePercentage").value(87.5));
    }

    @Test
    @DisplayName("Bulk attendance update for a batch validates every entry")
    void bulkAttendance() throws Exception {
        long batchId = createBatch(5);
        long e1 = enrolOk(createStudent(), batchId);
        long e2 = enrolOk(createStudent(), batchId);
        putJson("/api/batches/" + batchId + "/attendance", Map.of("entries", List.of(
                Map.of("enrolmentId", e1, "attendancePercentage", 90),
                Map.of("enrolmentId", e2, "attendancePercentage", 150))))
                .andExpect(status().isBadRequest());
        putJson("/api/batches/" + batchId + "/attendance", Map.of("entries", List.of(
                Map.of("enrolmentId", e1, "attendancePercentage", 90),
                Map.of("enrolmentId", e2, "attendancePercentage", 75.25))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));
    }

    @Test
    @DisplayName("Cancelled batch rejects new enrolments with 409")
    void cancelledBatch() throws Exception {
        long batchId = createBatch(5);
        mockMvc.perform(patch("/api/batches/" + batchId + "/cancel")).andExpect(status().isOk());
        enrol(createStudent(), batchId, null)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(containsString("cancelled")));
    }

    @Test
    @DisplayName("Future enrolment date is rejected with 400")
    void futureEnrolmentDate() throws Exception {
        long batchId = createBatch(5);
        Map<String, Object> body = new HashMap<>();
        body.put("studentId", createStudent());
        body.put("batchId", batchId);
        body.put("enrolmentDate", LocalDate.now().plusDays(2).toString());
        postJson("/api/enrolments", body).andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("Inactive student cannot be enrolled (409); missing student returns 404")
    void studentEligibility() throws Exception {
        long batchId = createBatch(5);
        long studentId = createStudent();
        patchJson("/api/students/" + studentId + "/status", Map.of("status", "SUSPENDED")).andExpect(status().isOk());
        enrol(studentId, batchId, null).andExpect(status().isConflict());
        enrol(999999, batchId, null).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("PUT changing WAITLISTED to ENROLLED respects capacity")
    void promoteFromWaitlist() throws Exception {
        long batchId = createBatch(1);
        long seated = enrolOk(createStudent(), batchId);
        long waitingStudent = createStudent();
        long waitlisted = read(enrol(waitingStudent, batchId, "WAITLISTED").andExpect(status().isCreated()))
                .get("enrolmentId").asLong();

        Map<String, Object> update = new HashMap<>();
        update.put("studentId", waitingStudent);
        update.put("batchId", batchId);
        update.put("status", "ENROLLED");
        putJson("/api/enrolments/" + waitlisted, update).andExpect(status().isConflict());

        mockMvc.perform(patch("/api/enrolments/" + seated + "/withdraw")).andExpect(status().isOk());
        putJson("/api/enrolments/" + waitlisted, update)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ENROLLED"));
    }

    @Test
    @DisplayName("Enrolment list supports filtering by batch and status")
    void listFilter() throws Exception {
        long batchId = createBatch(5);
        enrolOk(createStudent(), batchId);
        enrol(createStudent(), batchId, "WAITLISTED").andExpect(status().isCreated());
        mockMvc.perform(get("/api/enrolments").param("batchId", String.valueOf(batchId)).param("status", "WAITLISTED"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1));
    }
}
