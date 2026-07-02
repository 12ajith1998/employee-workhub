package com.workhub.service;

import com.workhub.dto.EmployeeDto;
import com.workhub.entity.Department;
import com.workhub.entity.Employee;
import com.workhub.entity.Role;
import com.workhub.exception.BadRequestException;
import com.workhub.exception.ResourceNotFoundException;
import com.workhub.repository.DepartmentRepository;
import com.workhub.repository.EmployeeRepository;
import com.workhub.repository.RoleRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public EmployeeService(EmployeeRepository employeeRepository, DepartmentRepository departmentRepository,
                            RoleRepository roleRepository, PasswordEncoder passwordEncoder) {
        this.employeeRepository = employeeRepository;
        this.departmentRepository = departmentRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<EmployeeDto> getAll() {
        return employeeRepository.findAll().stream().map(this::toDto).toList();
    }

    public List<EmployeeDto> search(String q) {
        return employeeRepository.search(q).stream().map(this::toDto).toList();
    }

    public EmployeeDto getById(Long id) {
        return toDto(findEntity(id));
    }

    @Transactional
    public EmployeeDto create(EmployeeDto dto) {
        if (employeeRepository.existsByEmail(dto.getEmail())) {
            throw new BadRequestException("Email already in use: " + dto.getEmail());
        }
        if (employeeRepository.existsByEmployeeCode(dto.getEmployeeCode())) {
            throw new BadRequestException("Employee code already in use: " + dto.getEmployeeCode());
        }

        Employee employee = new Employee();
        applyDto(employee, dto);
        employee.setPasswordHash(passwordEncoder.encode(
                dto.getPassword() != null ? dto.getPassword() : "Welcome@123"));

        return toDto(employeeRepository.save(employee));
    }

    @Transactional
    public EmployeeDto update(Long id, EmployeeDto dto) {
        Employee employee = findEntity(id);
        applyDto(employee, dto);
        employee.setUpdatedAt(LocalDateTime.now());
        return toDto(employeeRepository.save(employee));
    }

    @Transactional
    public void delete(Long id) {
        Employee employee = findEntity(id);
        employee.setStatus("TERMINATED"); // soft delete
        employeeRepository.save(employee);
    }

    private void applyDto(Employee employee, EmployeeDto dto) {
        employee.setEmployeeCode(dto.getEmployeeCode());
        employee.setFirstName(dto.getFirstName());
        employee.setLastName(dto.getLastName());
        employee.setEmail(dto.getEmail());
        employee.setPhone(dto.getPhone());
        employee.setDesignation(dto.getDesignation());
        employee.setDateOfJoining(dto.getDateOfJoining());
        if (dto.getStatus() != null) employee.setStatus(dto.getStatus());

        if (dto.getDepartmentId() != null) {
            Department dept = departmentRepository.findById(dto.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found: " + dto.getDepartmentId()));
            employee.setDepartment(dept);
        }
        if (dto.getRoleId() != null) {
            Role role = roleRepository.findById(dto.getRoleId())
                    .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + dto.getRoleId()));
            employee.setRole(role);
        }
        if (dto.getManagerId() != null) {
            Employee manager = employeeRepository.findById(dto.getManagerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Manager not found: " + dto.getManagerId()));
            employee.setManager(manager);
        }
    }

    private Employee findEntity(Long id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + id));
    }

    private EmployeeDto toDto(Employee e) {
        EmployeeDto dto = new EmployeeDto();
        dto.setId(e.getId());
        dto.setEmployeeCode(e.getEmployeeCode());
        dto.setFirstName(e.getFirstName());
        dto.setLastName(e.getLastName());
        dto.setEmail(e.getEmail());
        dto.setPhone(e.getPhone());
        dto.setDesignation(e.getDesignation());
        dto.setDateOfJoining(e.getDateOfJoining());
        dto.setStatus(e.getStatus());
        if (e.getDepartment() != null) {
            dto.setDepartmentId(e.getDepartment().getId());
            dto.setDepartmentName(e.getDepartment().getName());
        }
        if (e.getRole() != null) {
            dto.setRoleId(e.getRole().getId());
            dto.setRoleName(e.getRole().getName());
        }
        if (e.getManager() != null) {
            dto.setManagerId(e.getManager().getId());
        }
        return dto;
    }
}
