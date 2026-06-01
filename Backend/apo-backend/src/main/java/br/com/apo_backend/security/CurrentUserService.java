package br.com.apo_backend.security;

import br.com.apo_backend.entity.Usuario;
import br.com.apo_backend.exception.ForbiddenException;
import br.com.apo_backend.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;

import java.util.Set;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CurrentUserService {
    private final UsuarioRepository usuarioRepository;

    public Usuario currentUser() {
        Jwt jwt = currentJwt();
        String subject = jwt.getSubject();
        String email = jwt.getClaimAsString("email");
        Optional<Usuario> byKeycloakId = subject == null || subject.isBlank()
                ? Optional.empty()
                : usuarioRepository.findByKeycloakId(subject);
        return byKeycloakId
                .or(() -> email == null || email.isBlank() ? Optional.empty() : usuarioRepository.findByEmail(email))
                .orElseThrow(() -> new ForbiddenException("Usuario autenticado nao cadastrado no sistema"));
    }

    public Jwt currentJwt() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof Jwt jwt)) {
            throw new ForbiddenException("Token JWT ausente");
        }
        return jwt;
    }

    public Set<String> currentAuthorities() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null) {
            return Set.of();
        }
        return authentication.getAuthorities().stream()
                .map(Object::toString)
                .collect(Collectors.toSet());
    }
}
