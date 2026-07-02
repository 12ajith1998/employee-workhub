package com.workhub.service;

import com.workhub.dto.LoginRequest;
import com.workhub.dto.LoginResponse;
import com.workhub.entity.Employee;
import com.workhub.repository.EmployeeRepository;
import com.workhub.security.EmployeeUserDetails;
import com.workhub.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final EmployeeRepository employeeRepository;

    public AuthService(AuthenticationManager authenticationManager, JwtService jwtService,
                        EmployeeRepository employeeRepository) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.employeeRepository = employeeRepository;
    }

    public LoginResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));

        Employee employee = employeeRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        String token = jwtService.generateToken(new EmployeeUserDetails(employee));

        return new LoginResponse(
                token,
                employee.getEmail(),
                employee.getFirstName() + " " + employee.getLastName(),
                employee.getRole() != null ? employee.getRole().getName() : null
        );
    }
}
