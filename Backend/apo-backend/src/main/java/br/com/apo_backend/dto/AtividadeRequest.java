package br.com.apo_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record AtividadeRequest(
        @NotNull Long alunoId,
        @NotNull Long tipoAtividadeId,
        @NotBlank @Size(max = 2000) String descricao,
        @NotNull LocalDate dataAtividade,
        LocalDate dataInicio,
        LocalDate dataTermino
) {
}
