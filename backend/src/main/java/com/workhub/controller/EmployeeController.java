package com.workhub.controller;

import com.workhub.dto.ApiResponse;
import com.workhub.dto.EmployeeDto;
import com.workhub.service.EmployeeService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @GetMapping
    public ApiResponse<List<EmployeeDto>> getAll(@RequestParam(required = false) String q) {
        List<EmployeeDto> result = (q != null && !q.isBlank())
                ? employeeService.search(q)
                : employeeService.getAll();
        return ApiResponse.ok(result);
    }

    @GetMapping("/{id}")
    public ApiResponse<EmployeeDto> getById(@PathVariable Long id) {
        return ApiResponse.ok(employeeService.getById(id));
    }

    @PostMapping
    public ApiResponse<EmployeeDto> create(@RequestBody EmployeeDto dto) {
        return ApiResponse.ok("Employee created", employeeService.create(dto));
    }

    @PutMapping("/{id}")
    public ApiResponse<EmployeeDto> update(@PathVariable Long id, @RequestBody EmployeeDto dto) {
        return ApiResponse.ok("Employee updated", employeeService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        employeeService.delete(id);
        return ApiResponse.ok("Employee deactivated", null);
    }
}
