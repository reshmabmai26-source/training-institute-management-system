package com.traininginstitute.controller;

import com.traininginstitute.dto.ActiveStatusRequest;
import com.traininginstitute.dto.CourseRequest;
import com.traininginstitute.dto.CourseResponse;
import com.traininginstitute.dto.PageResponse;
import com.traininginstitute.service.CourseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.Set;

import static com.traininginstitute.config.PaginationUtils.pageable;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private static final Set<String> SORT_FIELDS = Set.of("courseId", "courseCode", "title", "category", "durationHours", "fee", "active");

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    @GetMapping
    public PageResponse<CourseResponse> list(@RequestParam(required = false) String search,
                                             @RequestParam(required = false) Boolean active,
                                             @RequestParam(required = false) String category,
                                             @RequestParam(defaultValue = "0") int page,
                                             @RequestParam(defaultValue = "10") int size,
                                             @RequestParam(required = false) String sort) {
        return courseService.list(search, active, category, pageable(page, size, sort, SORT_FIELDS, "courseCode"));
    }

    @GetMapping("/{id}")
    public CourseResponse get(@PathVariable Long id) {
        return courseService.get(id);
    }

    @PostMapping
    public ResponseEntity<CourseResponse> create(@Valid @RequestBody CourseRequest request) {
        CourseResponse created = courseService.create(request);
        return ResponseEntity.created(ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}")
                .buildAndExpand(created.courseId()).toUri()).body(created);
    }

    @PutMapping("/{id}")
    public CourseResponse update(@PathVariable Long id, @Valid @RequestBody CourseRequest request) {
        return courseService.update(id, request);
    }

    /** Activates or deactivates a course. */
    @PatchMapping("/{id}/status")
    public CourseResponse setStatus(@PathVariable Long id, @Valid @RequestBody ActiveStatusRequest request) {
        return courseService.setActive(id, request.active());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        courseService.delete(id);
    }
}
