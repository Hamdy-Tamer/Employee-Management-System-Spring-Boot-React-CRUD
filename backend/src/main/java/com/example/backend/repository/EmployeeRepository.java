package com.example.backend.repository;

import com.example.backend.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    Optional<Employee> findEmployeeByEmail(String email);

    /**
     * Search across all text-like fields using a single keyword.
     * Case-insensitive, partial match.
     * For enums (gender/role/department), we cast to String for LIKE matching.
     * For salary, we cast to String so "5" matches "55000", "58000", etc.
     */
    @Query("""
            SELECT e FROM Employee e
            WHERE LOWER(e.firstName)  LIKE LOWER(CONCAT('%', :kw, '%'))
               OR LOWER(e.lastName)   LIKE LOWER(CONCAT('%', :kw, '%'))
               OR LOWER(e.email)      LIKE LOWER(CONCAT('%', :kw, '%'))
               OR LOWER(CAST(e.gender     AS string)) LIKE LOWER(CONCAT('%', :kw, '%'))
               OR LOWER(CAST(e.role       AS string)) LIKE LOWER(CONCAT('%', :kw, '%'))
               OR LOWER(CAST(e.department AS string)) LIKE LOWER(CONCAT('%', :kw, '%'))
               OR CAST(e.salary AS string) LIKE CONCAT('%', :kw, '%')
            """)
    List<Employee> searchAllFields(@Param("kw") String keyword);

    /**
     * Search a single field only.
     * `field` must be one of: firstName, lastName, email, gender, role, department, salary.
     */
    @Query("""
            SELECT e FROM Employee e
            WHERE (:field = 'firstName'  AND LOWER(e.firstName)  LIKE LOWER(CONCAT('%', :kw, '%')))
               OR (:field = 'lastName'   AND LOWER(e.lastName)   LIKE LOWER(CONCAT('%', :kw, '%')))
               OR (:field = 'email'      AND LOWER(e.email)      LIKE LOWER(CONCAT('%', :kw, '%')))
               OR (:field = 'gender'     AND LOWER(CAST(e.gender     AS string)) LIKE LOWER(CONCAT('%', :kw, '%')))
               OR (:field = 'role'       AND LOWER(CAST(e.role       AS string)) LIKE LOWER(CONCAT('%', :kw, '%')))
               OR (:field = 'department' AND LOWER(CAST(e.department AS string)) LIKE LOWER(CONCAT('%', :kw, '%')))
               OR (:field = 'salary'     AND CAST(e.salary AS string) LIKE CONCAT('%', :kw, '%'))
            """)
    List<Employee> searchByField(@Param("field") String field, @Param("kw") String keyword);
}