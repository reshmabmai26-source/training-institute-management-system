package com.traininginstitute.config;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.Set;

/** Builds safe {@link Pageable} instances from request parameters. */
public final class PaginationUtils {

    public static final int MAX_PAGE_SIZE = 500;

    private PaginationUtils() {
    }

    public static Pageable pageable(int page, int size, String sort, Set<String> allowedSortFields, String defaultSort) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);
        String field = defaultSort;
        Sort.Direction direction = Sort.Direction.ASC;
        if (sort != null && !sort.isBlank()) {
            String[] parts = sort.split(",");
            if (allowedSortFields.contains(parts[0].trim())) {
                field = parts[0].trim();
            }
            if (parts.length > 1 && parts[1].trim().equalsIgnoreCase("desc")) {
                direction = Sort.Direction.DESC;
            }
        }
        return PageRequest.of(safePage, safeSize, Sort.by(direction, field));
    }

    public static String normalize(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    public static String like(String value) {
        return "%" + value.toLowerCase() + "%";
    }
}
