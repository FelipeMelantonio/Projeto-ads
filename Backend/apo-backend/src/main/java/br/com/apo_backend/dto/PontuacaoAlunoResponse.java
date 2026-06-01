package br.com.apo_backend.dto;

import java.math.BigDecimal;

public record PontuacaoAlunoResponse(
        Long alunoId,
        String alunoNome,
        BigDecimal pontuacaoTotal,
        boolean apoCumprida,
        BigDecimal pontuacaoMinima
) {
}
