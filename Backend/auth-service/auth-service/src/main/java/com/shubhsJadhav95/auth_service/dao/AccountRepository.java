package com.shubhsJadhav95.auth_service.dao;

import com.shubhsJadhav95.auth_service.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AccountRepository extends JpaRepository<User,Long> {

    Optional<User> findByEmail(String email);


    Boolean existsByEmail(String Email);


}
