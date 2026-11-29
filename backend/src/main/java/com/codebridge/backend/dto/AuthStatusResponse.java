package com.codebridge.backend.dto;

/**
 * Who is signed in, and how. Returned by GET /api/auth/me.
 *
 * @param authenticated true when the request carries a valid session or Basic credentials
 * @param method        "oauth2", "basic", or null when signed out
 * @param name          display name
 * @param login         GitHub login (OAuth) or username (Basic)
 * @param avatarUrl     GitHub avatar URL (OAuth only)
 * @param oauth2Enabled true when a GitHub OAuth client is configured on the backend
 * @param loginUrl      where the browser should go to start GitHub sign-in
 */
public record AuthStatusResponse(
        boolean authenticated,
        String method,
        String name,
        String login,
        String avatarUrl,
        boolean oauth2Enabled,
        String loginUrl
) {
}
