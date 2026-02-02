package com.shubhsJadhav95.auth_service.service.impl;

import com.shubhsJadhav95.auth_service.dao.*;
import com.shubhsJadhav95.auth_service.dto.RegisterRequestDTO;
import com.shubhsJadhav95.auth_service.dto.RegisterResponseDTO;
import com.shubhsJadhav95.auth_service.model.*;
import com.shubhsJadhav95.auth_service.service.IAccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.web.server.ResponseStatusException;

import java.util.concurrent.ThreadLocalRandom;

@Service
@RequiredArgsConstructor
public class AccountServiceImpl implements IAccountService {

    private final AccountRepository accountRepository;
    private final DoctorRepository doctorRepository;
    private final LabRepository labRepository;
    private final PharmacyRepository pharmacyRepository;
    private final PatientRepository patientRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailServiceImpl emailService;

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

    @Override
    public RegisterResponseDTO getProfile(String email) {
      User existingUser = accountRepository.findByEmail(email)
              .orElseThrow(()-> new UsernameNotFoundException("User Not Found "+email));
      return convertToRegisterResponse(existingUser);


    }


    @Override
    public void sendRestOtp(String email) {
        User existingUser = accountRepository.findByEmail(email)
                .orElseThrow(()->new UsernameNotFoundException("User not found:"+email));

        //Generate an 6 digit otp
        String otp = String.valueOf(ThreadLocalRandom.current().nextInt(100000, 1000000));

        //Calculate an expire time(current time + 15 minutes in millisecounds)
        long expiryTime = System.currentTimeMillis() + (15*60*1000);

        //update the profile User
        existingUser.setResetOtp(otp);
        existingUser.setResetOtpExpiredAt(expiryTime);

        //save into an database
        accountRepository.save(existingUser);

        //send otp to gmail
        try {
            //send  reset otp email
            emailService.sendResetOtpEmail(existingUser.getEmail(),otp);
        }
        catch(Exception ex){
            throw new RuntimeException("Unable to send email");
            }

    }

    @Override
    public void resetPassword(String email, String otp, String newPassword) {
        User existingUser = accountRepository.findByEmail(email)
                .orElseThrow(()->new UsernameNotFoundException("User not found:"+email));
        if(existingUser.getResetOtp()==null || !existingUser.getResetOtp().equals(otp)){
            throw new RuntimeException("Invalid OTP");
        }
        if(existingUser.getResetOtpExpiredAt() < System.currentTimeMillis()){
            throw new RuntimeException("OTP EXPIRED");
        }
        existingUser.setPassword(passwordEncoder.encode(newPassword));
        existingUser.setResetOtp(null);
        existingUser.setResetOtpExpiredAt(0L);

        accountRepository.save(existingUser);
    }

    @Override
    public void sendOtp(String email) {
            User existingUser = accountRepository.findByEmail(email)
                    .orElseThrow(()-> new UsernameNotFoundException("User not Found"+email));
            if(existingUser.getIsAccountVerified()!= null && existingUser.getIsAccountVerified()){
                return;
            }
            //generate 6 digit otp
        String otp = String.valueOf(ThreadLocalRandom.current().nextInt(100000, 1000000));

        //Calculate an expire time(current time + 24 hours in millisecounds)
        long expiryTime = System.currentTimeMillis() + (24*60*60*1000);

        //update the verify otp
        existingUser.setVerifyOtp(otp);
        existingUser.setVerifyOtpExpiredAt(expiryTime);

        accountRepository.save(existingUser);
        //send otp to gmail
        try {
            //send  reset otp email
            emailService.sendOtpEmailToVerify(existingUser.getEmail(),otp);
        }
        catch(Exception ex){
            throw new RuntimeException("Unable to send email");
        }

    }

    @Override
    public void verifyOtp(String email, String otp) {
        User existingUser = accountRepository.findByEmail(email)
                .orElseThrow(()->new UsernameNotFoundException("User not found:"+email));
        if(existingUser.getVerifyOtp()==null || !existingUser.getVerifyOtp().equals(otp)){
            throw new RuntimeException("Invalid OTP");
        }
        if(existingUser.getVerifyOtpExpiredAt() < System.currentTimeMillis()){
            throw new RuntimeException("OTP EXPIRED");
        }
        existingUser.setIsAccountVerified(true);
        existingUser.setVerifyOtp(null);
        existingUser.setResetOtpExpiredAt(0L);

        accountRepository.save(existingUser);
    }



    @Override
    public String getLoggedInUserId(String email) {
        User existingUser = accountRepository.findByEmail(email)
                .orElseThrow(()-> new UsernameNotFoundException("User not Found"+email));
        return existingUser.getEmail();
    }

    // Build user object without saving
    private User buildUser(RegisterRequestDTO dto) {
        return User.builder()
                .name(dto.getName())
                .email(dto.getEmail())
                .password(passwordEncoder.encode(dto.getPassword()))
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
