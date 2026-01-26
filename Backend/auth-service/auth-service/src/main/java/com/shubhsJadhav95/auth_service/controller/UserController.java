package com.shubhsJadhav95.auth_service.controller;


import com.shubhsJadhav95.auth_service.constants.AccountsConstants;
import com.shubhsJadhav95.auth_service.dto.ErrorResponseDto;
import com.shubhsJadhav95.auth_service.dto.RegisterRequestDTO;
import com.shubhsJadhav95.auth_service.dto.RegisterResponseDTO;
import com.shubhsJadhav95.auth_service.service.IAccountService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import static org.springframework.web.servlet.function.ServerResponse.status;

@Slf4j
@RestController
@RequestMapping("/auth")
@Validated
@RequiredArgsConstructor
public class UserController {

    @Autowired
    private IAccountService iAccountService;

    @Operation(
            summary = "Create Account REST API",
            description = "REST API to create new Customer &  Account inside NeoCare"
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "201",
                    description = "HTTP Status CREATED"
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "HTTP Status Internal Server Error",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponseDto.class)
                    )
            )
    }
    )
    @PostMapping("/create")
    public ResponseEntity<RegisterResponseDTO> createProfile(
            @Valid @RequestBody RegisterRequestDTO registerRequestDTO) {

        RegisterResponseDTO response =
                iAccountService.createAccount(registerRequestDTO);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);

    }







}
