package com.ecommerce.userservice.controller;

import com.ecommerce.userservice.dto.AuthResponse;
import com.ecommerce.userservice.dto.LoginRequest;
import com.ecommerce.userservice.dto.RegisterRequest;
import com.ecommerce.userservice.model.User;
import com.ecommerce.userservice.repository.UserRepository;
import com.ecommerce.userservice.util.JwtUtil;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Autowired
    public AuthController(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Username already exists"));
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email already exists"));
        }

        // Map role, defaulting to ROLE_CUSTOMER
        String role = "ROLE_CUSTOMER";
        if (request.getRole() != null) {
            String roleUpper = request.getRole().toUpperCase();
            if (roleUpper.equals("ADMIN") || roleUpper.equals("ROLE_ADMIN")) {
                role = "ROLE_ADMIN";
            }
        }

        User user = new User(
                request.getUsername(),
                request.getEmail(),
                passwordEncoder.encode(request.getPassword()),
                role,
                request.getFullName(),
                request.getPhone(),
                request.getAddressLine(),
                request.getCity(),
                request.getState(),
                request.getPincode()
        );

        User savedUser = userRepository.save(user);
        String token = jwtUtil.generateToken(savedUser.getId(), savedUser.getUsername(), savedUser.getRole());

        return ResponseEntity.status(HttpStatus.CREATED).body(new AuthResponse(
                token, savedUser.getUsername(), savedUser.getEmail(), savedUser.getRole(), savedUser.getId(),
                savedUser.getFullName(), savedUser.getPhone(), savedUser.getAddressLine(), savedUser.getCity(), savedUser.getState(), savedUser.getPincode()
        ));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        Optional<User> userOpt = userRepository.findByUsername(request.getUsername());
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (passwordEncoder.matches(request.getPassword(), user.getPassword())) {
                String token = jwtUtil.generateToken(user.getId(), user.getUsername(), user.getRole());
                return ResponseEntity.ok(new AuthResponse(
                        token, user.getUsername(), user.getEmail(), user.getRole(), user.getId(),
                        user.getFullName(), user.getPhone(), user.getAddressLine(), user.getCity(), user.getState(), user.getPincode()
                ));
            }
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Invalid username or password"));
    }

    @GetMapping("/validate")
    public ResponseEntity<?> validateToken(@RequestParam String token) {
        if (jwtUtil.validateToken(token)) {
            String userId = jwtUtil.getUserIdFromToken(token);
            String role = jwtUtil.getRoleFromToken(token);
            String username = jwtUtil.getClaimFromToken(token, claims -> claims.get("username", String.class));
            
            Map<String, Object> body = new HashMap<>();
            body.put("userId", userId);
            body.put("username", username);
            body.put("role", role);
            body.put("valid", true);
            return ResponseEntity.ok(body);
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("valid", false, "error", "Invalid or expired token"));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(@RequestHeader(value = "X-User-Id", required = false) String headerUserId,
                                @RequestHeader(value = "X-User-Role", required = false) String headerUserRole) {
        if (headerUserId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Unauthorized access. No user details found in gateway headers."));
        }
        
        return userRepository.findById(Long.parseLong(headerUserId))
                .map(user -> {
                    Map<String, Object> profile = new HashMap<>();
                    profile.put("id", user.getId());
                    profile.put("username", user.getUsername());
                    profile.put("email", user.getEmail());
                    profile.put("role", user.getRole());
                    profile.put("fullName", user.getFullName());
                    profile.put("phone", user.getPhone());
                    profile.put("addressLine", user.getAddressLine());
                    profile.put("city", user.getCity());
                    profile.put("state", user.getState());
                    profile.put("pincode", user.getPincode());
                    profile.put("createdAt", user.getCreatedAt());
                    return ResponseEntity.ok(profile);
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "User not found")));
    }
}
