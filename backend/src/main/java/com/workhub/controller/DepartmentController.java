package com.workhub.controller;

import com.workhub.dto.ApiResponse;
import com.workhub.entity.Department;
import com.workhub.service.DepartmentService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/departments")
public class DepartmentController {

    private final DepartmentService departmentService;

    public DepartmentController(DepartmentService departmentService) {
        this.departmentService = departmentService;
    }

    @GetMapping
    public ApiResponse<List<Department>> getAll() {
        return ApiResponse.ok(departmentService.getAll());
    }

    @GetMapping("/{id}")
    public ApiResponse<Department> getById(@PathVariable Long id) {
        return ApiResponse.ok(departmentService.getById(id));
    }

    @PostMapping
    public ApiResponse<Department> create(@RequestBody Department department) {
        return ApiResponse.ok("Department created", departmentService.create(department));
    }

    @PutMapping("/{id}")
    public ApiResponse<Department> update(@PathVariable Long id, @RequestBody Department department) {
        return ApiResponse.ok("Department updated", departmentService.update(id, department));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        departmentService.delete(id);
        return ApiResponse.ok("Department deleted", null);
    }
}
