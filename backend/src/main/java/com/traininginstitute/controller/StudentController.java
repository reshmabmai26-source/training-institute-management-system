package com.traininginstitute.controller;

import com.traininginstitute.dto.PageResponse;
import com.traininginstitute.dto.StudentRequest;
import com.traininginstitute.dto.StudentResponse;
import com.traininginstitute.dto.StudentStatusRequest;
import com.traininginstitute.entity.StudentStatus;
import com.traininginstitute.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.Set;

import static com.traininginstitute.config.PaginationUtils.pageable;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private static final Set<String> SORT_FIELDS = Set.of("studentId", "studentCode", "fullName", "email", "registrationDate", "status");

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping
    public PageResponse<StudentResponse> list(@RequestParam(required = false) String search,
                                              @RequestParam(required = false) StudentStatus status,
                                              @RequestParam(defaultValue = "0") int page,
                                              @RequestParam(defaultValue = "10") int size,
                                              @RequestParam(required = false) String sort) {
        return studentService.list(search, status, pageable(page, size, sort, SORT_FIELDS, "fullName"));
    }

    @GetMapping("/{id}")
    public StudentResponse get(@PathVariable Long id) {
        return studentService.get(id);
    }

    @PostMapping
    public ResponseEntity<StudentResponse> create(@Valid @RequestBody StudentRequest request) {
        StudentResponse created = studentService.create(request);
        return ResponseEntity.created(ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}")
                .buildAndExpand(created.studentId()).toUri()).body(created);
    }

    @PutMapping("/{id}")
    public StudentResponse update(@PathVariable Long id, @Valid @RequestBody StudentRequest request) {
        return studentService.update(id, request);
    }

    /** Changes only the student's status (ACTIVE, INACTIVE, GRADUATED, SUSPENDED). */
    @PatchMapping("/{id}/status")
    public StudentResponse updateStatus(@PathVariable Long id, @Valid @RequestBody StudentStatusRequest request) {
        return studentService.updateStatus(id, request.status());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        studentService.delete(id);
    }
}
