package br.com.apo_backend.dto;

import br.com.apo_backend.enums.RoleSistema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.Set;

public record UsuarioRequest(
        String keycloakId,
        @NotBlank @Size(max = 150) String nome,
        @NotBlank @Email @Size(max = 180) String email,
        @NotNull Boolean ativo,
        @NotNull Set<RoleSistema> roles
) {
}
