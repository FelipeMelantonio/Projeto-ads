package br.com.apo_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record AlunoRequest(
        @NotNull Long usuarioId,
        @NotBlank @Size(max = 150) String nome,
        @NotNull LocalDate dataIngresso,
        LocalDate dataPrevistaDefesa,
        Long orientadorId
) {
}
