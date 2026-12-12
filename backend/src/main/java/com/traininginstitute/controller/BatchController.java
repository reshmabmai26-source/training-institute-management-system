package com.traininginstitute.controller;

import com.traininginstitute.dto.*;
import com.traininginstitute.entity.BatchMode;
import com.traininginstitute.entity.BatchStatus;
import com.traininginstitute.service.BatchService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.List;
import java.util.Set;

import static com.traininginstitute.config.PaginationUtils.pageable;

@RestController
@RequestMapping("/api/batches")
public class BatchController {

    private static final Set<String> SORT_FIELDS = Set.of("batchId", "batchCode", "startDate", "endDate", "capacity", "status", "mode");

    private final BatchService batchService;

    public BatchController(BatchService batchService) {
        this.batchService = batchService;
    }

    @GetMapping
    public PageResponse<BatchResponse> list(@RequestParam(required = false) String search,
                                            @RequestParam(required = false) BatchStatus status,
                                            @RequestParam(required = false) BatchMode mode,
                                            @RequestParam(required = false) Long courseId,
                                            @RequestParam(required = false) Long trainerId,
                                            @RequestParam(defaultValue = "0") int page,
                                            @RequestParam(defaultValue = "10") int size,
                                            @RequestParam(required = false) String sort) {
        return batchService.list(search, status, mode, courseId, trainerId,
                pageable(page, size, sort, SORT_FIELDS, "startDate"));
    }

    @GetMapping("/{id}")
    public BatchResponse get(@PathVariable Long id) {
        return batchService.get(id);
    }

    @PostMapping
    public ResponseEntity<BatchResponse> create(@Valid @RequestBody BatchRequest request) {
        BatchResponse created = batchService.create(request);
        return ResponseEntity.created(ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}")
                .buildAndExpand(created.batchId()).toUri()).body(created);
    }

    @PutMapping("/{id}")
    public BatchResponse update(@PathVariable Long id, @Valid @RequestBody BatchRequest request) {
        return batchService.update(id, request);
    }

    /** Cancels a batch (used instead of deleting a batch that has enrolments). */
    @PatchMapping("/{id}/cancel")
    public BatchResponse cancel(@PathVariable Long id) {
        return batchService.cancel(id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        batchService.delete(id);
    }

    @GetMapping("/{id}/roster")
    public List<EnrolmentResponse> roster(@PathVariable Long id) {
        return batchService.roster(id);
    }

    @GetMapping("/{id}/summary")
    public BatchSummaryResponse summary(@PathVariable Long id) {
        return batchService.summary(id);
    }

    @GetMapping("/{id}/attendance")
    public List<EnrolmentResponse> attendance(@PathVariable Long id) {
        return batchService.attendance(id);
    }

    /** Updates the attendance percentage of several enrolments in this batch at once. */
    @PutMapping("/{id}/attendance")
    public List<EnrolmentResponse> updateAttendance(@PathVariable Long id,
                                                    @Valid @RequestBody BulkAttendanceUpdateRequest request) {
        return batchService.updateAttendance(id, request);
    }
}
