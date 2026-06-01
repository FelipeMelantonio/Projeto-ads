package br.com.apo_backend.dto;

import java.time.LocalDateTime;

public record NotificacaoResponse(
        Long id,
        Long usuarioId,
        String mensagem,
        boolean lida,
        LocalDateTime dataCriacao
) {
}
