package com.shubhsJadhav95.auth_service.service;

import com.shubhsJadhav95.auth_service.dto.RegisterRequestDTO;
import com.shubhsJadhav95.auth_service.dto.RegisterResponseDTO;
import jakarta.validation.Valid;

public interface IAccountService {
    RegisterResponseDTO createAccount(@Valid RegisterRequestDTO registerRequestDTO);

    RegisterResponseDTO getProfile(String email);

    void sendRestOtp(String email);
    void resetPassword(String email,String otp,String newPassword);

    void sendOtp(String email);

    void verifyOtp(String email,String otp);

    String getLoggedInUserId(String email);
}



