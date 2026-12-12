package com.traininginstitute.api;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Base class for REST API integration tests. Each test runs in a transaction
 * that is rolled back, against an in-memory H2 database (test profile).
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
abstract class AbstractApiTest {

    private static final AtomicInteger SEQ = new AtomicInteger(1);

    @Autowired
    protected MockMvc mockMvc;

    @Autowired
    protected ObjectMapper objectMapper;

    protected static int next() {
        return SEQ.getAndIncrement();
    }

    protected ResultActions postJson(String url, Object body) throws Exception {
        return mockMvc.perform(post(url).contentType(MediaType.APPLICATION_JSON).content(objectMapper.writeValueAsString(body)));
    }

    protected ResultActions putJson(String url, Object body) throws Exception {
        return mockMvc.perform(put(url).contentType(MediaType.APPLICATION_JSON).content(objectMapper.writeValueAsString(body)));
    }

    protected ResultActions patchJson(String url, Object body) throws Exception {
        return mockMvc.perform(patch(url).contentType(MediaType.APPLICATION_JSON).content(objectMapper.writeValueAsString(body)));
    }

    protected JsonNode read(ResultActions actions) throws Exception {
        return objectMapper.readTree(actions.andReturn().getResponse().getContentAsString());
    }

    protected Map<String, Object> courseBody() {
        Map<String, Object> m = new HashMap<>();
        m.put("courseCode", "C-" + next());
        m.put("title", "Spring Boot Essentials");
        m.put("category", "Software Development");
        m.put("durationHours", 40);
        m.put("fee", 12000.50);
        m.put("description", "Test course");
        m.put("active", true);
        return m;
    }

    protected Map<String, Object> trainerBody() {
        int n = next();
        Map<String, Object> m = new HashMap<>();
        m.put("trainerCode", "T-" + n);
        m.put("fullName", "Trainer Number " + n);
        m.put("email", "trainer" + n + "@test.example");
        m.put("phone", "9800000000");
        m.put("expertise", "Java");
        m.put("active", true);
        return m;
    }

    protected Map<String, Object> studentBody() {
        int n = next();
        Map<String, Object> m = new HashMap<>();
        m.put("studentCode", "S-" + n);
        m.put("fullName", "Student Number " + n);
        m.put("email", "student" + n + "@test.example");
        m.put("phone", "9700000000");
        m.put("qualification", "B.Sc");
        m.put("registrationDate", LocalDate.now().minusDays(10).toString());
        m.put("status", "ACTIVE");
        return m;
    }

    protected Map<String, Object> batchBody(long courseId, long trainerId, int capacity) {
        Map<String, Object> m = new HashMap<>();
        m.put("batchCode", "B-" + next());
        m.put("courseId", courseId);
        m.put("trainerId", trainerId);
        m.put("startDate", LocalDate.now().minusDays(5).toString());
        m.put("endDate", LocalDate.now().plusDays(60).toString());
        m.put("mode", "OFFLINE");
        m.put("capacity", capacity);
        m.put("status", "RUNNING");
        return m;
    }

    protected long createCourse() throws Exception {
        return read(postJson("/api/courses", courseBody()).andExpect(status().isCreated())).get("courseId").asLong();
    }

    protected long createTrainer() throws Exception {
        return read(postJson("/api/trainers", trainerBody()).andExpect(status().isCreated())).get("trainerId").asLong();
    }

    protected long createStudent() throws Exception {
        return read(postJson("/api/students", studentBody()).andExpect(status().isCreated())).get("studentId").asLong();
    }

    protected long createBatch(int capacity) throws Exception {
        return read(postJson("/api/batches", batchBody(createCourse(), createTrainer(), capacity))
                .andExpect(status().isCreated())).get("batchId").asLong();
    }

    protected ResultActions enrol(long studentId, long batchId, String status) throws Exception {
        Map<String, Object> m = new HashMap<>();
        m.put("studentId", studentId);
        m.put("batchId", batchId);
        m.put("enrolmentDate", LocalDate.now().toString());
        if (status != null) {
            m.put("status", status);
        }
        return postJson("/api/enrolments", m);
    }

    protected long enrolOk(long studentId, long batchId) throws Exception {
        return read(enrol(studentId, batchId, null).andExpect(status().isCreated())).get("enrolmentId").asLong();
    }
}
