package com.workhub.controller;

import com.workhub.dto.ApiResponse;
import com.workhub.dto.LeaveRequestDto;
import com.workhub.service.LeaveService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leave-requests")
public class LeaveController {

    private final LeaveService leaveService;

    public LeaveController(LeaveService leaveService) {
        this.leaveService = leaveService;
    }

    @PostMapping
    public ApiResponse<LeaveRequestDto> apply(@RequestBody LeaveRequestDto dto) {
        return ApiResponse.ok("Leave request submitted", leaveService.apply(dto));
    }

    @PutMapping("/{id}/decide")
    public ApiResponse<LeaveRequestDto> decide(@PathVariable Long id,
                                                @RequestParam Long approverId,
                                                @RequestParam boolean approve) {
        return ApiResponse.ok("Leave request updated", leaveService.decide(id, approverId, approve));
    }

    @GetMapping("/employee/{employeeId}")
    public ApiResponse<List<LeaveRequestDto>> byEmployee(@PathVariable Long employeeId) {
        return ApiResponse.ok(leaveService.byEmployee(employeeId));
    }

    @GetMapping("/pending")
    public ApiResponse<List<LeaveRequestDto>> pending() {
        return ApiResponse.ok(leaveService.pending());
    }
}
