package com.workhub.service;

import com.workhub.dto.LeaveRequestDto;
import com.workhub.entity.Employee;
import com.workhub.entity.LeaveRequest;
import com.workhub.entity.LeaveType;
import com.workhub.exception.BadRequestException;
import com.workhub.exception.ResourceNotFoundException;
import com.workhub.repository.EmployeeRepository;
import com.workhub.repository.LeaveRequestRepository;
import com.workhub.repository.LeaveTypeRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class LeaveService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final LeaveTypeRepository leaveTypeRepository;
    private final EmployeeRepository employeeRepository;

    public LeaveService(LeaveRequestRepository leaveRequestRepository, LeaveTypeRepository leaveTypeRepository,
                         EmployeeRepository employeeRepository) {
        this.leaveRequestRepository = leaveRequestRepository;
        this.leaveTypeRepository = leaveTypeRepository;
        this.employeeRepository = employeeRepository;
    }

    public LeaveRequestDto apply(LeaveRequestDto dto) {
        if (dto.getEndDate().isBefore(dto.getStartDate())) {
            throw new BadRequestException("End date cannot be before start date");
        }

        Employee employee = employeeRepository.findById(dto.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + dto.getEmployeeId()));
        LeaveType leaveType = leaveTypeRepository.findById(dto.getLeaveTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("Leave type not found: " + dto.getLeaveTypeId()));

        LeaveRequest request = new LeaveRequest();
        request.setEmployee(employee);
        request.setLeaveType(leaveType);
        request.setStartDate(dto.getStartDate());
        request.setEndDate(dto.getEndDate());
        request.setReason(dto.getReason());
        request.setStatus("PENDING");

        return toDto(leaveRequestRepository.save(request));
    }

    public LeaveRequestDto decide(Long requestId, Long approverId, boolean approve) {
        LeaveRequest request = leaveRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found: " + requestId));

        if (!"PENDING".equals(request.getStatus())) {
            throw new BadRequestException("Leave request already decided");
        }

        Employee approver = employeeRepository.findById(approverId)
                .orElseThrow(() -> new ResourceNotFoundException("Approver not found: " + approverId));

        request.setStatus(approve ? "APPROVED" : "REJECTED");
        request.setApprovedBy(approver);
        request.setDecidedAt(LocalDateTime.now());

        return toDto(leaveRequestRepository.save(request));
    }

    public List<LeaveRequestDto> byEmployee(Long employeeId) {
        return leaveRequestRepository.findByEmployeeIdOrderByAppliedAtDesc(employeeId)
                .stream().map(this::toDto).toList();
    }

    public List<LeaveRequestDto> pending() {
        return leaveRequestRepository.findByStatus("PENDING").stream().map(this::toDto).toList();
    }

    private LeaveRequestDto toDto(LeaveRequest r) {
        LeaveRequestDto dto = new LeaveRequestDto();
        dto.setId(r.getId());
        dto.setEmployeeId(r.getEmployee().getId());
        dto.setEmployeeName(r.getEmployee().getFirstName() + " " + r.getEmployee().getLastName());
        dto.setLeaveTypeId(r.getLeaveType().getId());
        dto.setLeaveTypeName(r.getLeaveType().getName());
        dto.setStartDate(r.getStartDate());
        dto.setEndDate(r.getEndDate());
        dto.setReason(r.getReason());
        dto.setStatus(r.getStatus());
        return dto;
    }
}
