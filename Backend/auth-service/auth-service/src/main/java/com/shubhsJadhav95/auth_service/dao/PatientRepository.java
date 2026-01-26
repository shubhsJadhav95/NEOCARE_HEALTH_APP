package com.shubhsJadhav95.auth_service.dao;

import com.shubhsJadhav95.auth_service.model.Patient;
import com.shubhsJadhav95.auth_service.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PatientRepository extends JpaRepository<Patient,Long> {

}
