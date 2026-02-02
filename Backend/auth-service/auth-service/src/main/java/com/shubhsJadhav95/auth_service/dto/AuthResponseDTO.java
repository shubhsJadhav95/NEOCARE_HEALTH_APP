package com.shubhsJadhav95.auth_service.dto;


import lombok.*;

@Data
@AllArgsConstructor
public class AuthResponseDTO {

    private String email;
    private String token;
}
