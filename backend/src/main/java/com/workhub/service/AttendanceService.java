package com.workhub.service;

import com.workhub.dto.AttendanceDto;
import com.workhub.entity.Attendance;
import com.workhub.entity.Employee;
import com.workhub.exception.BadRequestException;
import com.workhub.exception.ResourceNotFoundException;
import com.workhub.repository.AttendanceRepository;
import com.workhub.repository.EmployeeRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;

    public AttendanceService(AttendanceRepository attendanceRepository, EmployeeRepository employeeRepository) {
        this.attendanceRepository = attendanceRepository;
        this.employeeRepository = employeeRepository;
    }

    public AttendanceDto checkIn(Long employeeId) {
        LocalDate today = LocalDate.now();
        Attendance attendance = attendanceRepository.findByEmployeeIdAndWorkDate(employeeId, today)
                .orElseGet(Attendance::new);

        if (attendance.getCheckIn() != null) {
            throw new BadRequestException("Already checked in today");
        }

        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));

        attendance.setEmployee(employee);
        attendance.setWorkDate(today);
        attendance.setCheckIn(LocalDateTime.now());
        attendance.setStatus("PRESENT");

        return toDto(attendanceRepository.save(attendance));
    }

    public AttendanceDto checkOut(Long employeeId) {
        LocalDate today = LocalDate.now();
        Attendance attendance = attendanceRepository.findByEmployeeIdAndWorkDate(employeeId, today)
                .orElseThrow(() -> new BadRequestException("No check-in found for today"));

        attendance.setCheckOut(LocalDateTime.now());
        return toDto(attendanceRepository.save(attendance));
    }

    public List<AttendanceDto> history(Long employeeId) {
        return attendanceRepository.findByEmployeeIdOrderByWorkDateDesc(employeeId)
                .stream().map(this::toDto).toList();
    }

    public List<AttendanceDto> byDate(LocalDate date) {
        return attendanceRepository.findByWorkDate(date).stream().map(this::toDto).toList();
    }

    private AttendanceDto toDto(Attendance a) {
        AttendanceDto dto = new AttendanceDto();
        dto.setId(a.getId());
        dto.setEmployeeId(a.getEmployee().getId());
        dto.setEmployeeName(a.getEmployee().getFirstName() + " " + a.getEmployee().getLastName());
        dto.setWorkDate(a.getWorkDate());
        dto.setCheckIn(a.getCheckIn());
        dto.setCheckOut(a.getCheckOut());
        dto.setStatus(a.getStatus());
        return dto;
    }
}
