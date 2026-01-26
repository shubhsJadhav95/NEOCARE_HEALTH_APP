package com.shubhsJadhav95.auth_service.service.impl;

import com.shubhsJadhav95.auth_service.dao.*;
import com.shubhsJadhav95.auth_service.dto.RegisterRequestDTO;
import com.shubhsJadhav95.auth_service.dto.RegisterResponseDTO;
import com.shubhsJadhav95.auth_service.model.*;
import com.shubhsJadhav95.auth_service.service.IAccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AccountServiceImpl implements IAccountService {

    private final AccountRepository accountRepository;
    private final DoctorRepository doctorRepository;
    private final LabRepository labRepository;
    private final PharmacyRepository pharmacyRepository;
    private final PatientRepository patientRepository;

    @Override
    public RegisterResponseDTO createAccount(RegisterRequestDTO registerRequestDTO) {
        // Build user object (do not save yet)
        User newAccount = buildUser(registerRequestDTO);

        try {
            // Save user first
            newAccount = accountRepository.save(newAccount);

            // Save role-specific entities after user is saved
            switch (newAccount.getRole()) {
                case PATIENT -> savePatient(newAccount, registerRequestDTO);
                case DOCTOR -> saveDoctor(newAccount, registerRequestDTO);
                case LABASSISTANT -> saveLabAssistant(newAccount, registerRequestDTO);
                case PHARMACY -> savePharmacy(newAccount, registerRequestDTO);
            }

            return convertToRegisterResponse(newAccount);

        } catch (DataIntegrityViolationException ex) {
            // This will trigger if email already exists
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email Already Exists");
        }
    }

    // Build user object without saving
    private User buildUser(RegisterRequestDTO dto) {
        return User.builder()
                .name(dto.getName())
                .email(dto.getEmail())
                .password(dto.getPassword())
                .gender(dto.getGender())
                .role(User.Role.valueOf(dto.getRole().toUpperCase()))
                .isAccountVerified(false)
                .build();
    }

    // Role-specific save methods
    private void savePatient(User user, RegisterRequestDTO dto) {
        Patient patient = new Patient();
        patient.setUser(user);
        patient.setBloodGroup(dto.getBloodGroup());
        patient.setPhoneNumber(dto.getPhoneNumber());
        patientRepository.save(patient);
    }

    private void saveDoctor(User user, RegisterRequestDTO dto) {
        Doctor doctor = new Doctor();
        doctor.setUser(user);
        doctor.setSpecialization(dto.getSpecialization());
        doctor.setLicenseNumber(dto.getLicenseNumber());
        doctorRepository.save(doctor);
    }

    private void saveLabAssistant(User user, RegisterRequestDTO dto) {
        LabAssistant lab = new LabAssistant();
        lab.setUser(user);
        lab.setLabName(dto.getLabName());
        lab.setLabRegNumber(dto.getLabRegNumber());
        labRepository.save(lab);
    }

    private void savePharmacy(User user, RegisterRequestDTO dto) {
        Pharmacy pharmacy = new Pharmacy();
        pharmacy.setUser(user);
        pharmacy.setPharmacyName(dto.getPharmacyName());
        pharmacy.setPharmacyRegNo(dto.getPharmacyRegNo());
        pharmacyRepository.save(pharmacy);
    }

    private RegisterResponseDTO convertToRegisterResponse(User newAccount) {
        return RegisterResponseDTO.builder()
                .id(newAccount.getId())
                .email(newAccount.getEmail())
                .name(newAccount.getName())
                .role(newAccount.getRole().name())
                .isAccountVerified(newAccount.getIsAccountVerified())
                .message("Account created successfully")
                .build();
    }
}
