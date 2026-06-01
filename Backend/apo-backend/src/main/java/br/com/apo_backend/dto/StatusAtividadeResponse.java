package br.com.apo_backend.dto;

import br.com.apo_backend.enums.StatusAtividade;

public record StatusAtividadeResponse(Long atividadeId, StatusAtividade status) {
}
