package br.com.apo_backend.dto;

import java.time.LocalDate;

public record AlunoResponse(
        Long id,
        Long usuarioId,
        String nome,
        LocalDate dataIngresso,
        LocalDate dataPrevistaDefesa,
        Long orientadorId,
        String orientadorNome,
        boolean apoCumprida,
        LocalDate dataCumprimentoApo
) {
}
