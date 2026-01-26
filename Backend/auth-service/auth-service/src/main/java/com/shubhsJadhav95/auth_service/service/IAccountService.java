package com.shubhsJadhav95.auth_service.service;

import com.shubhsJadhav95.auth_service.dto.RegisterRequestDTO;
import com.shubhsJadhav95.auth_service.dto.RegisterResponseDTO;
import jakarta.validation.Valid;

public interface IAccountService {
    RegisterResponseDTO createAccount(@Valid RegisterRequestDTO registerRequestDTO);
}

