package com.clothesshop.features.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public AuthDtos.AuthResponse register(@Valid @RequestBody AuthDtos.RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthDtos.AuthResponse login(@Valid @RequestBody AuthDtos.LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/me")
    public ResponseEntity<AuthDtos.AuthResponse> me(@AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(authService.getProfile(principal.getUsername()));
    }

    @GetMapping("/google/url")
    public AuthDtos.GoogleUrlResponse googleAuthUrl(HttpServletRequest request) {
        String redirectUri = resolveBaseUrl(request) + "/api/auth/google/callback";
        return new AuthDtos.GoogleUrlResponse(authService.buildGoogleAuthorizationUrl(redirectUri));
    }

    @GetMapping(value = {"/google/callback", "/google/callback/"}, produces = MediaType.TEXT_HTML_VALUE)
    public ResponseEntity<String> googleCallback(
            @RequestParam(name = "code", required = false) String code,
            @RequestParam(name = "error", required = false) String error,
            HttpServletRequest request
    ) {
        try {
            if (error != null && !error.isBlank()) {
                throw new IllegalArgumentException("Google sign-in was cancelled");
            }
            if (code == null || code.isBlank()) {
                throw new IllegalArgumentException("Missing Google authorization code");
            }
            String redirectUri = resolveBaseUrl(request) + "/api/auth/google/callback";
            AuthDtos.AuthResponse auth = authService.authenticateWithGoogleCode(code, redirectUri);
            String payloadJson = objectMapper.writeValueAsString(auth);
            String html = "<!doctype html><html><body><script>"
                    + "if(window.opener){window.opener.postMessage({type:'OAUTH_AUTH_SUCCESS',auth:" + payloadJson + "},'*');window.close();}"
                    + "else{window.location.href='/';}"
                    + "</script><p>Signed in with Google. You can close this window.</p></body></html>";
            return ResponseEntity.ok().contentType(MediaType.TEXT_HTML).body(html);
        } catch (Exception ex) {
            String safeMsg = escapeHtml(ex.getMessage() != null ? ex.getMessage() : "Google sign-in failed");
            String html = "<!doctype html><html><body><script>"
                    + "if(window.opener){window.opener.postMessage({type:'OAUTH_AUTH_ERROR',message:" + jsonQuote(safeMsg) + "},'*');window.close();}"
                    + "</script><p>" + safeMsg + "</p></body></html>";
            return ResponseEntity.badRequest().contentType(MediaType.TEXT_HTML).body(html);
        }
    }

    private String resolveBaseUrl(HttpServletRequest request) {
        String envAppUrl = System.getenv("APP_URL");
        if (envAppUrl != null && !envAppUrl.isBlank()) {
            return envAppUrl.trim().replaceAll("/+$", "");
        }
        String proto = request.getHeader("X-Forwarded-Proto");
        String host = request.getHeader("X-Forwarded-Host");
        if (proto != null && !proto.isBlank() && host != null && !host.isBlank()) {
            return proto + "://" + host;
        }
        String origin = request.getHeader("Origin");
        if (origin != null && !origin.isBlank()) {
            return origin.replaceAll("/+$", "");
        }
        int port = request.getServerPort();
        String scheme = request.getScheme();
        boolean defaultPort = ("http".equals(scheme) && port == 80) || ("https".equals(scheme) && port == 443);
        return scheme + "://" + request.getServerName() + (defaultPort ? "" : ":" + port);
    }

    private String escapeHtml(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }

    private String jsonQuote(String s) {
        try {
            return objectMapper.writeValueAsString(s);
        } catch (Exception e) {
            return "\"Sign-in failed\"";
        }
    }
}
