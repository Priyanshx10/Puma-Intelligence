package com.pumaintelligence.commerce.identity;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final UserRepository users;
    private final PasswordEncoder passwords;
    private final JwtEncoder jwtEncoder;
    private final String issuer;
    private final long ttlMinutes;

    public AuthController(UserRepository users, PasswordEncoder passwords, JwtEncoder jwtEncoder,
            @Value("${app.security.jwt-issuer}") String issuer,
            @Value("${app.security.token-ttl-minutes}") long ttlMinutes) {
        this.users = users; this.passwords = passwords; this.jwtEncoder = jwtEncoder;
        this.issuer = issuer; this.ttlMinutes = ttlMinutes;
    }

    public record Credentials(@Email @NotBlank String email, @NotBlank @Size(min=10, max=72) String password) {}

    @PostMapping("/register")
    public Map<String, Object> register(@Valid @RequestBody Credentials credentials) {
        String email = credentials.email().trim().toLowerCase();
        if (users.existsByEmailIgnoreCase(email)) throw new ResponseStatusException(HttpStatus.CONFLICT, "Account already exists.");
        AppUser user = users.save(new AppUser(email, passwords.encode(credentials.password())));
        return tokenResponse(user);
    }

    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody Credentials credentials) {
        AppUser user = users.findByEmailIgnoreCase(credentials.email().trim())
            .filter(candidate -> passwords.matches(credentials.password(), candidate.getPasswordHash()))
            .filter(AppUser::isEnabled)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));
        return tokenResponse(user);
    }

    private Map<String, Object> tokenResponse(AppUser user) {
        Instant now = Instant.now();
        Instant expiresAt = now.plus(ttlMinutes, ChronoUnit.MINUTES);
        JwtClaimsSet claims = JwtClaimsSet.builder().issuer(issuer).issuedAt(now).expiresAt(expiresAt)
            .subject(user.getId().toString()).claim("email", user.getEmail()).claim("role", user.getRole()).build();
        String token = jwtEncoder.encode(JwtEncoderParameters.from(
            org.springframework.security.oauth2.jwt.JwsHeader.with(MacAlgorithm.HS256).build(), claims)).getTokenValue();
        return Map.of("accessToken", token, "tokenType", "Bearer", "expiresAt", expiresAt.toString(),
            "user", Map.of("id", user.getId(), "email", user.getEmail(), "role", user.getRole()));
    }
}
