package com.shubhsJadhav95.auth_service.dao;

import com.shubhsJadhav95.auth_service.model.LabAssistant;
import com.shubhsJadhav95.auth_service.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LabRepository extends JpaRepository<LabAssistant,Long> {

}
