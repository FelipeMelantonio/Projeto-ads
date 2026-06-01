package br.com.apo_backend.security;

import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

@Component
public class KeycloakJwtAuthenticationConverter implements Converter<Jwt, AbstractAuthenticationToken> {
    @Override
    public AbstractAuthenticationToken convert(Jwt jwt) {
        Set<GrantedAuthority> authorities = new HashSet<>();
        extractRealmRoles(jwt).forEach(role -> authorities.add(new SimpleGrantedAuthority(normalize(role))));
        extractResourceRoles(jwt).forEach(role -> authorities.add(new SimpleGrantedAuthority(normalize(role))));
        return new JwtAuthenticationToken(jwt, authorities, principalName(jwt));
    }

    private Collection<String> extractRealmRoles(Jwt jwt) {
        Map<String, Object> realmAccess = jwt.getClaimAsMap("realm_access");
        return extractRoles(realmAccess);
    }

    private Collection<String> extractResourceRoles(Jwt jwt) {
        Map<String, Object> resourceAccess = jwt.getClaimAsMap("resource_access");
        if (resourceAccess == null) {
            return Set.of();
        }
        Set<String> roles = new HashSet<>();
        resourceAccess.values().forEach(value -> {
            if (value instanceof Map<?, ?> clientAccess) {
                roles.addAll(extractRoles((Map<String, Object>) clientAccess));
            }
        });
        return roles;
    }

    private Collection<String> extractRoles(Map<String, Object> access) {
        if (access == null || !(access.get("roles") instanceof Collection<?> values)) {
            return Set.of();
        }
        Set<String> roles = new HashSet<>();
        values.forEach(value -> roles.add(String.valueOf(value)));
        return roles;
    }

    private String normalize(String role) {
        return role.startsWith("ROLE_") ? role : "ROLE_" + role.toUpperCase();
    }

    private String principalName(Jwt jwt) {
        String email = jwt.getClaimAsString("email");
        return email == null ? jwt.getSubject() : email;
    }
}
