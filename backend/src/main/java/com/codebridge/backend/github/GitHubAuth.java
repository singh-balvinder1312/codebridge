package com.codebridge.backend.github;

import java.net.http.HttpRequest;

/**
 * Optional GitHub API authentication.
 *
 * <p>When the GITHUB_TOKEN environment variable (or the github.token
 * system property) is set, every GitHub API request sends it as a
 * Bearer token. That raises the rate limit from 60 to 5,000 requests
 * per hour, which the multi-call compatibility analysis needs.
 * Without a token, requests stay anonymous exactly as before.
 *
 * <p>The token is never logged or returned to API clients.
 */
public final class GitHubAuth {

    private GitHubAuth() {
    }

    /** The configured token, or null when none is set. */
    static String token() {
        String value = System.getProperty("github.token");
        if (value == null || value.isBlank()) {
            value = System.getenv("GITHUB_TOKEN");
        }
        return (value == null || value.isBlank()) ? null : value.trim();
    }

    /** True when requests will be authenticated. */
    public static boolean isConfigured() {
        return token() != null;
    }

    /** Adds the Authorization header to a java.net.http request when a token is set. */
    static HttpRequest.Builder apply(HttpRequest.Builder builder) {
        String token = token();
        if (token != null) {
            builder.header("Authorization", "Bearer " + token);
        }
        return builder;
    }
}
