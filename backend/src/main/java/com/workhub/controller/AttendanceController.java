package com.workhub.controller;

import com.workhub.dto.ApiResponse;
import com.workhub.dto.AttendanceDto;
import com.workhub.service.AttendanceService;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    @PostMapping("/check-in/{employeeId}")
    public ApiResponse<AttendanceDto> checkIn(@PathVariable Long employeeId) {
        return ApiResponse.ok("Checked in", attendanceService.checkIn(employeeId));
    }

    @PostMapping("/check-out/{employeeId}")
    public ApiResponse<AttendanceDto> checkOut(@PathVariable Long employeeId) {
        return ApiResponse.ok("Checked out", attendanceService.checkOut(employeeId));
    }

    @GetMapping("/employee/{employeeId}")
    public ApiResponse<List<AttendanceDto>> history(@PathVariable Long employeeId) {
        return ApiResponse.ok(attendanceService.history(employeeId));
    }

    @GetMapping("/date/{date}")
    public ApiResponse<List<AttendanceDto>> byDate(@PathVariable LocalDate date) {
        return ApiResponse.ok(attendanceService.byDate(date));
    }
}
