package com.example.backend.exception;

public class EmailAlreadyTakenException extends RuntimeException {

    private final String email;

    public EmailAlreadyTakenException(String email) {
        super("Email is already taken: " + email);
        this.email = email;
    }

    public String getEmail() {
        return email;
    }
}