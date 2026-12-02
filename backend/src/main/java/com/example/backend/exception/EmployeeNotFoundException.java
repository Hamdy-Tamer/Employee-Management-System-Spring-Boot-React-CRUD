package com.example.backend.exception;

public class EmployeeNotFoundException extends RuntimeException {

    private final Long id;

    public EmployeeNotFoundException(Long id) {
        super("Employee not found with id: " + id);
        this.id = id;
    }

    public EmployeeNotFoundException(String message) {
        super(message);
        this.id = null;
    }

    public Long getId() {
        return id;
    }
}