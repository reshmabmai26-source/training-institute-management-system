package com.traininginstitute.controller;

import com.traininginstitute.dto.AttendanceUpdateRequest;
import com.traininginstitute.dto.EnrolmentRequest;
import com.traininginstitute.dto.EnrolmentResponse;
import com.traininginstitute.dto.PageResponse;
import com.traininginstitute.entity.EnrolmentStatus;
import com.traininginstitute.service.EnrolmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.Set;

import static com.traininginstitute.config.PaginationUtils.pageable;

@RestController
@RequestMapping("/api/enrolments")
public class EnrolmentController {

    private static final Set<String> SORT_FIELDS = Set.of("enrolmentId", "enrolmentDate", "status", "attendancePercentage");

    private final EnrolmentService enrolmentService;

    public EnrolmentController(EnrolmentService enrolmentService) {
        this.enrolmentService = enrolmentService;
    }

    @GetMapping
    public PageResponse<EnrolmentResponse> list(@RequestParam(required = false) String search,
                                                @RequestParam(required = false) EnrolmentStatus status,
                                                @RequestParam(required = false) Long batchId,
                                                @RequestParam(required = false) Long studentId,
                                                @RequestParam(defaultValue = "0") int page,
                                                @RequestParam(defaultValue = "10") int size,
                                                @RequestParam(required = false) String sort) {
        return enrolmentService.list(search, status, batchId, studentId,
                pageable(page, size, sort, SORT_FIELDS, "enrolmentId"));
    }

    @GetMapping("/{id}")
    public EnrolmentResponse get(@PathVariable Long id) {
        return enrolmentService.get(id);
    }

    @PostMapping
    public ResponseEntity<EnrolmentResponse> create(@Valid @RequestBody EnrolmentRequest request) {
        EnrolmentResponse created = enrolmentService.create(request);
        return ResponseEntity.created(ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}")
                .buildAndExpand(created.enrolmentId()).toUri()).body(created);
    }

    @PutMapping("/{id}")
    public EnrolmentResponse update(@PathVariable Long id, @Valid @RequestBody EnrolmentRequest request) {
        return enrolmentService.update(id, request);
    }

    /** Marks the enrolment as WITHDRAWN, freeing a seat in the batch. */
    @PatchMapping("/{id}/withdraw")
    public EnrolmentResponse withdraw(@PathVariable Long id) {
        return enrolmentService.withdraw(id);
    }

    /** Updates only the attendance percentage of an enrolment. */
    @PatchMapping("/{id}/attendance")
    public EnrolmentResponse updateAttendance(@PathVariable Long id, @Valid @RequestBody AttendanceUpdateRequest request) {
        return enrolmentService.updateAttendance(id, request.attendancePercentage());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        enrolmentService.delete(id);
    }
}
