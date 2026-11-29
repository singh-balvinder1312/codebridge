package com.codebridge.backend.config;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;
import org.springframework.security.web.authentication.www.BasicAuthenticationEntryPoint;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;

import jakarta.servlet.DispatcherType;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            ObjectProvider<ClientRegistrationRepository> clientRegistrations,
            @Value("${codebridge.frontend-url:http://localhost:5173}")
            String frontendUrl) {

        http
                .authorizeHttpRequests(auth -> auth
                        // Allow internal error dispatches so security
                        // errors retain their original HTTP status.
                        .dispatcherTypeMatchers(
                                DispatcherType.ERROR
                        ).permitAll()

                        // Public endpoints: health check and the
                        // "who am I" probe the frontend calls before login.
                        .requestMatchers("/api/health", "/api/auth/me")
                        .permitAll()

                        // Require authentication everywhere else.
                        .anyRequest().authenticated()
                )
                // HTTP Basic stays available for Swagger, curl and tests.
                .httpBasic(basic -> {})
                .csrf(csrf -> csrf
                        .csrfTokenRepository(
                                CookieCsrfTokenRepository.withHttpOnlyFalse()
                        )
                        .csrfTokenRequestHandler(
                                new SpaCsrfTokenRequestHandler()
                        )
                )
                // SPA-friendly logout: POST /api/auth/logout -> 204.
                .logout(logout -> logout
                        .logoutUrl("/api/auth/logout")
                        .logoutSuccessHandler(
                                new HttpStatusReturningLogoutSuccessHandler(
                                        HttpStatus.NO_CONTENT
                                )
                        )
                );

        // Iteration 3: GitHub OAuth 2.0 login. Enabled only when a client
        // registration is configured (backend/application-local.properties),
        // so a fresh clone still runs with HTTP Basic alone.
        if (clientRegistrations.getIfAvailable() != null) {

            BasicAuthenticationEntryPoint basicEntryPoint =
                    new BasicAuthenticationEntryPoint();
            basicEntryPoint.setRealmName("CodeBridge");

            AuthenticationEntryPoint apiEntryPoint =
                    new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED);

            http
                    .oauth2Login(oauth -> oauth
                            .defaultSuccessUrl(frontendUrl + "/", true)
                            .failureUrl(frontendUrl + "/?authError=github")
                    )
                    // API calls get a plain 401 (no Basic pop-up) so the
                    // React app can show its "Sign in with GitHub" screen.
                    .exceptionHandling(ex -> ex.authenticationEntryPoint(
                            (request, response, exception) -> {
                                if (request.getRequestURI().startsWith("/api/")) {
                                    apiEntryPoint.commence(request, response, exception);
                                } else {
                                    basicEntryPoint.commence(request, response, exception);
                                }
                            }
                    ));
        }

        return http.build();
    }
}
