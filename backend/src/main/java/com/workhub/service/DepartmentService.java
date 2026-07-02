package com.workhub.service;

import com.workhub.entity.Department;
import com.workhub.exception.BadRequestException;
import com.workhub.exception.ResourceNotFoundException;
import com.workhub.repository.DepartmentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    public DepartmentService(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    public List<Department> getAll() {
        return departmentRepository.findAll();
    }

    public Department getById(Long id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found: " + id));
    }

    public Department create(Department department) {
        if (department.getCode() != null && departmentRepository.existsByCode(department.getCode())) {
            throw new BadRequestException("Department code already exists: " + department.getCode());
        }
        return departmentRepository.save(department);
    }

    public Department update(Long id, Department payload) {
        Department dept = getById(id);
        dept.setName(payload.getName());
        dept.setCode(payload.getCode());
        dept.setParentDepartment(payload.getParentDepartment());
        return departmentRepository.save(dept);
    }

    public void delete(Long id) {
        departmentRepository.delete(getById(id));
    }
}
