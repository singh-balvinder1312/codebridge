package com.codebridge.backend.controller;

import com.codebridge.backend.config.SecurityConfig;

import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Iteration 3 acceptance tests for the sign-in status endpoint. */
@WebMvcTest(AuthController.class)
@Import(SecurityConfig.class)
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void anonymousUserIsReportedAsSignedOut() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.authenticated").value(false))
                .andExpect(jsonPath("$.oauth2Enabled").value(false));
    }

    @Test
    void basicUserIsReportedWithBasicMethod() throws Exception {
        mockMvc.perform(get("/api/auth/me").with(user("demo")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.authenticated").value(true))
                .andExpect(jsonPath("$.method").value("basic"))
                .andExpect(jsonPath("$.login").value("demo"));
    }

    @Test
    void gitHubUserIsReportedWithProfile() throws Exception {
        DefaultOAuth2User gitHubUser = new DefaultOAuth2User(
                AuthorityUtils.createAuthorityList("OAUTH2_USER"),
                Map.of(
                        "id", 583231,
                        "login", "octocat",
                        "name", "The Octocat",
                        "avatar_url", "https://avatars.githubusercontent.com/u/583231"
                ),
                "login");

        OAuth2AuthenticationToken token = new OAuth2AuthenticationToken(
                gitHubUser, gitHubUser.getAuthorities(), "github");

        mockMvc.perform(get("/api/auth/me").with(authentication(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.authenticated").value(true))
                .andExpect(jsonPath("$.method").value("oauth2"))
                .andExpect(jsonPath("$.login").value("octocat"))
                .andExpect(jsonPath("$.name").value("The Octocat"))
                .andExpect(jsonPath("$.avatarUrl")
                        .value("https://avatars.githubusercontent.com/u/583231"));
    }

    @Test
    void logoutReturnsNoContent() throws Exception {
        mockMvc.perform(post("/api/auth/logout").with(user("demo")).with(csrf()))
                .andExpect(status().isNoContent());
    }
}
