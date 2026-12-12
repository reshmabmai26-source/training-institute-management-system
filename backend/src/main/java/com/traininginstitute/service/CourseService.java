package com.traininginstitute.service;

import com.traininginstitute.dto.CourseRequest;
import com.traininginstitute.dto.CourseResponse;
import com.traininginstitute.dto.PageResponse;
import com.traininginstitute.entity.Course;
import com.traininginstitute.exception.ConflictException;
import com.traininginstitute.exception.ResourceNotFoundException;
import com.traininginstitute.repository.BatchRepository;
import com.traininginstitute.repository.CourseRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static com.traininginstitute.config.PaginationUtils.like;
import static com.traininginstitute.config.PaginationUtils.normalize;

@Service
@Transactional(readOnly = true)
public class CourseService {

    private final CourseRepository courseRepository;
    private final BatchRepository batchRepository;

    public CourseService(CourseRepository courseRepository, BatchRepository batchRepository) {
        this.courseRepository = courseRepository;
        this.batchRepository = batchRepository;
    }

    public PageResponse<CourseResponse> list(String search, Boolean active, String category, Pageable pageable) {
        Specification<Course> spec = (root, query, cb) -> cb.conjunction();
        String term = normalize(search);
        if (term != null) {
            spec = spec.and((root, query, cb) -> cb.or(
                    cb.like(cb.lower(root.get("courseCode")), like(term)),
                    cb.like(cb.lower(root.get("title")), like(term)),
                    cb.like(cb.lower(root.get("category")), like(term))));
        }
        if (active != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("active"), active));
        }
        String cat = normalize(category);
        if (cat != null) {
            spec = spec.and((root, query, cb) -> cb.equal(cb.lower(root.get("category")), cat.toLowerCase()));
        }
        return PageResponse.of(courseRepository.findAll(spec, pageable), this::toResponse);
    }

    public CourseResponse get(Long id) {
        return toResponse(findCourse(id));
    }

    @Transactional
    public CourseResponse create(CourseRequest request) {
        String code = request.courseCode().trim().toUpperCase();
        if (courseRepository.existsByCourseCodeIgnoreCase(code)) {
            throw new ConflictException("Course code '" + code + "' already exists");
        }
        Course course = new Course();
        apply(course, request, code);
        course.setActive(request.active() == null || request.active());
        return toResponse(courseRepository.save(course));
    }

    @Transactional
    public CourseResponse update(Long id, CourseRequest request) {
        Course course = findCourse(id);
        String code = request.courseCode().trim().toUpperCase();
        if (courseRepository.existsByCourseCodeIgnoreCaseAndCourseIdNot(code, id)) {
            throw new ConflictException("Course code '" + code + "' already exists");
        }
        apply(course, request, code);
        if (request.active() != null) {
            course.setActive(request.active());
        }
        return toResponse(course);
    }

    @Transactional
    public CourseResponse setActive(Long id, boolean active) {
        Course course = findCourse(id);
        course.setActive(active);
        return toResponse(course);
    }

    @Transactional
    public void delete(Long id) {
        Course course = findCourse(id);
        long batches = batchRepository.countByCourseCourseId(id);
        if (batches > 0) {
            throw new ConflictException("Course '" + course.getCourseCode() + "' cannot be deleted because it has "
                    + batches + " batch(es). Deactivate the course instead.");
        }
        courseRepository.delete(course);
    }

    Course findCourse(Long id) {
        return courseRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Course", id));
    }

    private void apply(Course course, CourseRequest r, String code) {
        course.setCourseCode(code);
        course.setTitle(r.title().trim());
        course.setCategory(normalize(r.category()));
        course.setDurationHours(r.durationHours());
        course.setFee(r.fee());
        course.setDescription(normalize(r.description()));
    }

    private CourseResponse toResponse(Course course) {
        return CourseResponse.from(course, batchRepository.countByCourseCourseId(course.getCourseId()));
    }
}
