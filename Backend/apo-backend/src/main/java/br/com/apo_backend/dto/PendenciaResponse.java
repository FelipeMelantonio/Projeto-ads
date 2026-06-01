package br.com.apo_backend.dto;

import br.com.apo_backend.enums.StatusAtividade;

import java.time.LocalDate;

public record PendenciaResponse(
        Long atividadeId,
        String alunoNome,
        StatusAtividade status,
        LocalDate prazo
) {
}
