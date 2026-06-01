package br.com.apo_backend.dto;

import br.com.apo_backend.enums.RoleProfessor;

import java.util.Set;

public record ProfessorResponse(
        Long id,
        Long usuarioId,
        String nome,
        String email,
        Set<RoleProfessor> rolesProfessor,
        boolean ativo
) {
}
