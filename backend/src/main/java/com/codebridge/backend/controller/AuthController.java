package com.codebridge.backend.controller;

import com.codebridge.backend.dto.AuthStatusResponse;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Iteration 3: lets the React app discover whether the user is signed in
 * (GitHub OAuth 2.0 session or HTTP Basic) and whether OAuth is available.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    static final String GITHUB_LOGIN_URL = "/oauth2/authorization/github";

    private final ObjectProvider<ClientRegistrationRepository> clientRegistrations;

    public AuthController(
            ObjectProvider<ClientRegistrationRepository> clientRegistrations) {
        this.clientRegistrations = clientRegistrations;
    }

    @GetMapping("/me")
    public AuthStatusResponse me(Authentication authentication) {

        boolean oauth2Enabled = clientRegistrations.getIfAvailable() != null;
        String loginUrl = oauth2Enabled ? GITHUB_LOGIN_URL : null;

        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            return new AuthStatusResponse(
                    false, null, null, null, null, oauth2Enabled, loginUrl);
        }

        if (authentication instanceof OAuth2AuthenticationToken token) {
            OAuth2User user = token.getPrincipal();
            String login = attribute(user, "login");
            String name = attribute(user, "name");
            return new AuthStatusResponse(
                    true,
                    "oauth2",
                    name != null ? name : login,
                    login,
                    attribute(user, "avatar_url"),
                    oauth2Enabled,
                    loginUrl);
        }

        return new AuthStatusResponse(
                true,
                "basic",
                authentication.getName(),
                authentication.getName(),
                null,
                oauth2Enabled,
                loginUrl);
    }

    private static String attribute(OAuth2User user, String key) {
        Object value = user.getAttributes().get(key);
        return value == null || value.toString().isBlank() ? null : value.toString();
    }
}
