package com.example.backend.service;

import com.example.backend.dto.EmployeePatchDTO;
import com.example.backend.entity.Employee;
import com.example.backend.exception.EmployeeNotFoundException;
import com.example.backend.exception.EmailAlreadyTakenException;
import com.example.backend.repository.EmployeeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
@Transactional
public class EmployeeService {

    private final EmployeeRepository employeeRepository;

    public EmployeeService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    // ==================== CREATE ====================

    public Employee saveEmployee(Employee employee) {
        // Guard: reject duplicate emails before hitting the DB unique constraint
        employeeRepository.findEmployeeByEmail(employee.getEmail())
                .ifPresent(existing -> {
                    throw new EmailAlreadyTakenException(employee.getEmail());
                });

        return employeeRepository.save(employee);
    }

    // ==================== READ ====================

    @Transactional(readOnly = true)
    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Employee getEmployeeById(Long id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new EmployeeNotFoundException(id));
    }

    // ==================== UPDATE (PUT — full replace) ====================

    public Employee updateEmployee(Employee employee, Long id) {
        Employee existing = employeeRepository.findById(id)
                .orElseThrow(() -> new EmployeeNotFoundException(id));

        // Guard: new email must not belong to a DIFFERENT employee
        employeeRepository.findEmployeeByEmail(employee.getEmail())
                .filter(other -> !other.getId().equals(id))
                .ifPresent(other -> {
                    throw new EmailAlreadyTakenException(employee.getEmail());
                });

        existing.setFirstName(employee.getFirstName());
        existing.setLastName(employee.getLastName());
        existing.setEmail(employee.getEmail());
        existing.setGender(employee.getGender());
        existing.setRole(employee.getRole());
        existing.setDepartment(employee.getDepartment());
        existing.setSalary(employee.getSalary());

        return employeeRepository.save(existing);
    }

    // ==================== UPDATE (PATCH — partial) ====================

    public Employee patchEmployee(Long id, EmployeePatchDTO dto) {
        Employee existing = employeeRepository.findById(id)
                .orElseThrow(() -> new EmployeeNotFoundException(id));

        // Guard: only check email uniqueness if the email field is provided
        if (hasText(dto.getEmail())) {
            employeeRepository.findEmployeeByEmail(dto.getEmail())
                    .filter(other -> !other.getId().equals(id))
                    .ifPresent(other -> {
                        throw new EmailAlreadyTakenException(dto.getEmail());
                    });
        }

        // Apply only the fields that were provided (non-null AND non-blank)
        if (hasText(dto.getFirstName()))  existing.setFirstName(dto.getFirstName().trim());
        if (hasText(dto.getLastName()))   existing.setLastName(dto.getLastName().trim());
        if (hasText(dto.getEmail()))      existing.setEmail(dto.getEmail().trim());

        if (dto.getGender()     != null)  existing.setGender(dto.getGender());
        if (dto.getRole()       != null)  existing.setRole(dto.getRole());
        if (dto.getDepartment() != null)  existing.setDepartment(dto.getDepartment());
        if (dto.getSalary()     != null)  existing.setSalary(dto.getSalary());

        return employeeRepository.save(existing);
    }

    // ==================== DELETE ====================

    public void deleteEmployeeById(Long id) {
        employeeRepository.findById(id)
                .orElseThrow(() -> new EmployeeNotFoundException(id));
        employeeRepository.deleteById(id);
    }

    public void deleteAllEmployees() {
        employeeRepository.deleteAll();
    }

    // ==================== HELPERS ====================

    /**
     * Returns true if the string is non-null and contains at least one non-whitespace character.
     * Used to distinguish "user left field blank" (skip) from "user entered a value" (apply).
     */
    private boolean hasText(String s) {
        return s != null && !s.trim().isEmpty();
    }

    @Transactional(readOnly = true)
    public List<Employee> searchEmployees(String field, String keyword) {

        // No keyword → return everything
        if (keyword == null || keyword.trim().isEmpty()) {
            return employeeRepository.findAll();
        }

        String kw = keyword.trim();

        // Known fields for scoped search
        Set<String> allowedFields = Set.of(
                "firstName", "lastName", "email",
                "gender", "role", "department", "salary"
        );

        if (field != null && allowedFields.contains(field)) {
            return employeeRepository.searchByField(field, kw);
        }

        // Default — search all fields
        return employeeRepository.searchAllFields(kw);
    }
}