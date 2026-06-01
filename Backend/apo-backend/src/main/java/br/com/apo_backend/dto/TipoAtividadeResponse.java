package br.com.apo_backend.dto;

import java.math.BigDecimal;

public record TipoAtividadeResponse(
        Long id,
        String nome,
        String descricao,
        BigDecimal pontuacao,
        boolean ativo
) {
}
