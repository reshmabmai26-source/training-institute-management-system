package com.traininginstitute.controller;

import com.traininginstitute.dto.ActiveStatusRequest;
import com.traininginstitute.dto.PageResponse;
import com.traininginstitute.dto.TrainerRequest;
import com.traininginstitute.dto.TrainerResponse;
import com.traininginstitute.service.TrainerService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.Set;

import static com.traininginstitute.config.PaginationUtils.pageable;

@RestController
@RequestMapping("/api/trainers")
public class TrainerController {

    private static final Set<String> SORT_FIELDS = Set.of("trainerId", "trainerCode", "fullName", "email", "expertise", "active");

    private final TrainerService trainerService;

    public TrainerController(TrainerService trainerService) {
        this.trainerService = trainerService;
    }

    @GetMapping
    public PageResponse<TrainerResponse> list(@RequestParam(required = false) String search,
                                              @RequestParam(required = false) Boolean active,
                                              @RequestParam(defaultValue = "0") int page,
                                              @RequestParam(defaultValue = "10") int size,
                                              @RequestParam(required = false) String sort) {
        return trainerService.list(search, active, pageable(page, size, sort, SORT_FIELDS, "fullName"));
    }

    @GetMapping("/{id}")
    public TrainerResponse get(@PathVariable Long id) {
        return trainerService.get(id);
    }

    @PostMapping
    public ResponseEntity<TrainerResponse> create(@Valid @RequestBody TrainerRequest request) {
        TrainerResponse created = trainerService.create(request);
        return ResponseEntity.created(ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}")
                .buildAndExpand(created.trainerId()).toUri()).body(created);
    }

    @PutMapping("/{id}")
    public TrainerResponse update(@PathVariable Long id, @Valid @RequestBody TrainerRequest request) {
        return trainerService.update(id, request);
    }

    /** Activates or deactivates a trainer. */
    @PatchMapping("/{id}/status")
    public TrainerResponse setStatus(@PathVariable Long id, @Valid @RequestBody ActiveStatusRequest request) {
        return trainerService.setActive(id, request.active());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        trainerService.delete(id);
    }
}
