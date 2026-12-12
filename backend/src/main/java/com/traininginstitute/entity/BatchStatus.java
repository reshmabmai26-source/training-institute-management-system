package com.traininginstitute.entity;

/** Lifecycle status of a batch. */
public enum BatchStatus {
    SCHEDULED,
    RUNNING,
    COMPLETED,
    CANCELLED;

    /** Only scheduled or running batches accept new enrolments. */
    public boolean acceptsEnrolments() {
        return this == SCHEDULED || this == RUNNING;
    }
}
