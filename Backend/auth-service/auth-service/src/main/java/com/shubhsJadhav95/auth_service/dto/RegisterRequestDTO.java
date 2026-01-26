package com.shubhsJadhav95.auth_service.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequestDTO {



    @Schema(
            description = "Name of the customer",
            example = "Eazy Bytes",
            minLength = 5,
            maxLength = 30,
            required = true
    )
    @NotEmpty(message = "Name can not be null or empty")
    @Size(min = 5, max = 30, message = "The length of the customer name should be between 5 and 30")
    private String name;

    @Schema(
            description = "Email address of the customer",
            example = "shubhs@gmail.com",
            required = true
    )
    @NotEmpty(message = "Email address can not be null or empty")
    @Email(message = "Email address should be a valid value")
    private String email;

    @Schema(
            description = "Password for the account",
            example = "StrongP@ss123"
    )
    private String password;

    @Schema(
            description = "URL of the customer's profile photo",
            example = "https://example.com/photo.jpg"
    )
    private String photo;

    @Schema(
            description = "Gender of the customer",
            example = "Male"
    )
    private String gender;

    @Schema(
            description = "Role of the user (Patient, Doctor, Lab, Pharmacy)",
            example = "Patient"
    )
    private String role;

    // Patient-specific fields
    @Schema(
            description = "Blood group of the patient",
            example = "A+"
    )
    private String bloodGroup;

    @Schema(
            description = "Mobile number of the customer",
            example = "9345432123",
            pattern = "(^$|[0-9]{10})"
    )
    @Pattern(regexp = "(^$|[0-9]{10})", message = "Mobile number must be 10 digits")
    private String phoneNumber;

    // Doctor-specific fields
    @Schema(
            description = "Specialization of the doctor",
            example = "Cardiology"
    )
    private String specialization;

    @Schema(
            description = "License number of the doctor",
            example = "DOC123456"
    )
    private String licenseNumber;

    // Lab-specific fields
    @Schema(
            description = "Name of the lab",
            example = "HealthLab"
    )
    private String labName;

    @Schema(
            description = "Registration number of the lab",
            example = "LAB12345"
    )
    private String labRegNumber;

    // Pharmacy-specific fields
    @Schema(
            description = "Name of the pharmacy",
            example = "MedicoPharma"
    )
    private String pharmacyName;

    @Schema(
            description = "Registration number of the pharmacy",
            example = "PHARMA123"
    )
    private String pharmacyRegNo;
}
