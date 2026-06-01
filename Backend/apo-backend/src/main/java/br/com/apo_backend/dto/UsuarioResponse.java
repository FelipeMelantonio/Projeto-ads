package br.com.apo_backend.dto;

import br.com.apo_backend.enums.RoleSistema;

import java.time.LocalDateTime;
import java.util.Set;

public record UsuarioResponse(
        Long id,
        String keycloakId,
        String nome,
        String email,
        boolean ativo,
        Set<RoleSistema> roles,
        LocalDateTime dataCriacao
) {
}
