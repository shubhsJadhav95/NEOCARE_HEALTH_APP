package com.shubhsJadhav95.auth_service.dto;


import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthRequestDTO {

    private String email;
    private String password;
}
