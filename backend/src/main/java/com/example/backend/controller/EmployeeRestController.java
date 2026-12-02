package com.example.backend.controller;

import com.example.backend.entity.Department;
import com.example.backend.entity.Employee;
import com.example.backend.entity.Gender;
import com.example.backend.entity.Role;
import com.example.backend.service.EmployeeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/employees")
public class EmployeeRestController {

    private final EmployeeService employeeService;

    public EmployeeRestController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @GetMapping
    public List<Employee> getAll(@RequestParam(required = false) String keyword,
                                 @RequestParam(required = false) String field) {
        return employeeService.searchEmployees(field, keyword);
    }

    // Enum values for the form dropdowns (keeps React in sync with the backend enums)
    @GetMapping("/options")
    public Map<String, List<String>> options() {
        return Map.of(
                "genders", Arrays.stream(Gender.values()).map(Enum::name).toList(),
                "roles", Arrays.stream(Role.values()).map(Enum::name).toList(),
                "departments", Arrays.stream(Department.values()).map(Enum::name).toList()
        );
    }

    @GetMapping("/{id}")
    public Employee getOne(@PathVariable Long id) {
        return employeeService.getEmployeeById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Employee create(@Valid @RequestBody Employee employee) {
        employee.setId(null); // never let a client pick the id on create
        return employeeService.saveEmployee(employee);
    }

    @PutMapping("/{id}")
    public Employee update(@PathVariable Long id, @Valid @RequestBody Employee employee) {
        return employeeService.updateEmployee(employee, id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        employeeService.deleteEmployeeById(id);
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAll() {
        employeeService.deleteAllEmployees();
    }
}