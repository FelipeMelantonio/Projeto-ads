package br.com.apo_backend.dto;

import java.time.LocalDateTime;

public record AnexoResponse(
        Long id,
        Long atividadeId,
        String nomeArquivo,
        String tipoArquivo,
        String caminhoArquivo,
        LocalDateTime dataUpload
) {
}
