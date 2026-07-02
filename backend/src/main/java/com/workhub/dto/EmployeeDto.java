package com.workhub.dto;

import lombok.Getter;
import lombok.Setter;
import java.time.LocalDate;

@Getter
@Setter
public class EmployeeDto {
    private Long id;
    private String employeeCode;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String password;       // only used on create
    private Long departmentId;
    private String departmentName;
    private Long roleId;
    private String roleName;
    private Long managerId;
    private String designation;
    private LocalDate dateOfJoining;
    private String status;
}
