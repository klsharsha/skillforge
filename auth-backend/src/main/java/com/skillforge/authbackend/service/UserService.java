package com.skillforge.authbackend.service;

import com.skillforge.authbackend.model.User;
import com.skillforge.authbackend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // REGISTER USER
    // ================================
    public User register(User user) {

        // Check if email exists
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            throw new RuntimeException("Email already registered!");
        }

        // Password Encoding (IMPORTANT)
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        // Assign default role if null
        if (user.getRole() == null || user.getRole().isEmpty()) {
            user.setRole("STUDENT");
        }

        // Save user
        return userRepository.save(user);
    }

    // ================================
    // FIND USER BY EMAIL (USED IN LOGIN)
    // ================================
    public java.util.Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }
}
