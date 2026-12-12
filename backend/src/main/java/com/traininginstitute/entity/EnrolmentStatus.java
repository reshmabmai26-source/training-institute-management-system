package com.traininginstitute.entity;

import java.util.EnumSet;
import java.util.Set;

/** Status of a student's enrolment in a batch. */
public enum EnrolmentStatus {
    ENROLLED,
    WAITLISTED,
    COMPLETED,
    WITHDRAWN;

    /** Statuses that count as an "active" enrolment for duplicate detection. */
    public static final Set<EnrolmentStatus> ACTIVE_STATUSES = EnumSet.of(ENROLLED, WAITLISTED);

    public boolean isActive() {
        return ACTIVE_STATUSES.contains(this);
    }
}
