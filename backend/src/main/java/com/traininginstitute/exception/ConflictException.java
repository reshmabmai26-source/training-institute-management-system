package com.traininginstitute.exception;

/** Thrown when an operation conflicts with existing data or a business rule (HTTP 409). */
public class ConflictException extends RuntimeException {
    public ConflictException(String message) {
        super(message);
    }
}
