package br.com.apo_backend.dto;

import br.com.apo_backend.enums.RoleProfessor;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.Set;

public record ProfessorRequest(
        @NotNull Long usuarioId,
        @NotBlank @Size(max = 150) String nome,
        @NotBlank @Email @Size(max = 180) String email,
        @NotNull Set<RoleProfessor> rolesProfessor,
        @NotNull Boolean ativo
) {
}
