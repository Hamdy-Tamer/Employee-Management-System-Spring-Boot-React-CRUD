package com.example.backend.dto;

import com.example.backend.entity.Department;
import com.example.backend.entity.Gender;
import com.example.backend.entity.Role;
import jakarta.validation.constraints.*;
import lombok.Data;

/**
 * DTO used for PATCH requests.
 *
 * PATCH updates only the fields that are sent by the user.
 * For example, if the user sends only "salary", only the salary is updated.
 *
 * The fields can be null or empty because:
 * - null  → the user did not send this field
 * - ""    → the user left the field blank
 *
 * Both cases mean: "don't change this field".
 *
 * We use a separate DTO instead of Employee because Employee
 * contains validation rules that are not suitable for partial updates.
 */
@Data
public class EmployeePatchDTO {

    @Size(max = 50, message = "First name must be at most 50 characters")
    @Pattern(regexp = "^$|^[A-Za-z]+(?:[ '-][A-Za-z]+)*$",
            message = "First name may contain only letters")
    private String firstName;

    @Size(max = 50, message = "Last name must be at most 50 characters")
    @Pattern(regexp = "^$|^[A-Za-z]+(?:[ '-][A-Za-z]+)*$",
            message = "Last name may contain only letters")
    private String lastName;

    @Email(message = "Please provide a valid email address")
    private String email;

    private Gender gender;
    private Role role;
    private Department department;

    @Positive(message = "Salary must be greater than zero")
    @DecimalMin(value = "0.01", message = "Salary must be at least 0.01")
    @DecimalMax(value = "10000000.00", message = "Salary cannot exceed 10,000,000")
    @Digits(integer = 8, fraction = 2, message = "Salary format is invalid (max 2 decimal places)")
    private Double salary;
}