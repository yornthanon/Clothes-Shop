package com.clothesshop.features.auth;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newHttpClient();

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthenticationManager authenticationManager
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    @Transactional
    public AuthDtos.AuthResponse register(AuthDtos.RegisterRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new IllegalArgumentException("Email already registered");
        }
        User user = User.builder()
                .email(request.email().trim().toLowerCase())
                .passwordHash(passwordEncoder.encode(request.password()))
                .fullName(request.fullName().trim())
                .role(Role.ROLE_USER)
                .build();
        userRepository.save(user);
        return toResponse(user);
    }

    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest request) {
        String identifier = request.email().trim().toLowerCase();
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(identifier, request.password())
        );
        User user = userRepository.findByEmailIgnoreCaseOrUsernameIgnoreCase(identifier, identifier)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return toResponse(user);
    }

    public AuthDtos.AuthResponse getProfile(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return toResponse(user);
    }

    public String buildGoogleAuthorizationUrl(String redirectUri) {
        String clientId = System.getenv("GOOGLE_CLIENT_ID");
        if (clientId == null || clientId.isBlank()) {
            throw new IllegalStateException("Google OAuth2 is not configured on the server (missing GOOGLE_CLIENT_ID).");
        }
        return "https://accounts.google.com/o/oauth2/v2/auth"
                + "?client_id=" + urlEncode(clientId.trim())
                + "&redirect_uri=" + urlEncode(redirectUri)
                + "&response_type=code"
                + "&scope=" + urlEncode("openid email profile")
                + "&access_type=offline"
                + "&prompt=select_account";
    }

    @Transactional
    public AuthDtos.AuthResponse authenticateWithGoogleCode(String code, String redirectUri) {
        String clientId = System.getenv("GOOGLE_CLIENT_ID");
        String clientSecret = System.getenv("GOOGLE_CLIENT_SECRET");
        if (clientId == null || clientId.isBlank() || clientSecret == null || clientSecret.isBlank()) {
            throw new IllegalStateException("Google OAuth2 is not configured on the server.");
        }

        try {
            String form = "code=" + urlEncode(code)
                    + "&client_id=" + urlEncode(clientId.trim())
                    + "&client_secret=" + urlEncode(clientSecret.trim())
                    + "&redirect_uri=" + urlEncode(redirectUri)
                    + "&grant_type=authorization_code";

            HttpRequest tokenReq = HttpRequest.newBuilder()
                    .uri(URI.create("https://oauth2.googleapis.com/token"))
                    .header("Content-Type", "application/x-www-form-urlencoded")
                    .POST(HttpRequest.BodyPublishers.ofString(form))
                    .build();
            HttpResponse<String> tokenRes = httpClient.send(tokenReq, HttpResponse.BodyHandlers.ofString());
            if (tokenRes.statusCode() < 200 || tokenRes.statusCode() >= 300) {
                throw new IllegalArgumentException("Google token exchange failed");
            }

            JsonNode tokenJson = objectMapper.readTree(tokenRes.body());
            String accessToken = tokenJson.path("access_token").asText("");
            if (accessToken.isBlank()) {
                throw new IllegalArgumentException("Google access token missing");
            }

            HttpRequest userInfoReq = HttpRequest.newBuilder()
                    .uri(URI.create("https://openidconnect.googleapis.com/v1/userinfo"))
                    .header("Authorization", "Bearer " + accessToken)
                    .GET()
                    .build();
            HttpResponse<String> userInfoRes = httpClient.send(userInfoReq, HttpResponse.BodyHandlers.ofString());
            if (userInfoRes.statusCode() < 200 || userInfoRes.statusCode() >= 300) {
                throw new IllegalArgumentException("Unable to load Google profile");
            }

            JsonNode profile = objectMapper.readTree(userInfoRes.body());
            String email = profile.path("email").asText("").trim().toLowerCase();
            boolean emailVerified = profile.path("email_verified").asBoolean(true);
            String fullName = profile.path("name").asText("").trim();
            if (email.isBlank() || !emailVerified) {
                throw new IllegalArgumentException("Verified Google email is required");
            }
            if (fullName.isBlank()) {
                fullName = email.substring(0, email.indexOf('@'));
            }

            final String resolvedName = fullName;
            User user = userRepository.findByEmailIgnoreCase(email).orElseGet(() -> {
                User created = User.builder()
                        .email(email)
                        .passwordHash(passwordEncoder.encode(UUID.randomUUID().toString()))
                        .fullName(resolvedName)
                        .role(Role.ROLE_USER)
                        .build();
                return userRepository.save(created);
            });

            if (!user.isEnabled()) {
                throw new IllegalStateException("Account disabled");
            }
            if (!user.getFullName().equals(resolvedName) && user.getRole() == Role.ROLE_USER) {
                user.setFullName(resolvedName);
                userRepository.save(user);
            }
            return toResponse(user);
        } catch (RuntimeException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new IllegalStateException("Google OAuth2 sign-in failed");
        }
    }

    private AuthDtos.AuthResponse toResponse(User user) {
        return new AuthDtos.AuthResponse(
                jwtService.generateToken(user),
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getRole().name()
        );
    }

    private String urlEncode(String val) {
        return URLEncoder.encode(val, StandardCharsets.UTF_8);
    }
}
