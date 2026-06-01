package br.com.apo_backend.dto;

import br.com.apo_backend.enums.StatusAtividade;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record AtividadeResponse(
        Long id,
        Long alunoId,
        String alunoNome,
        Long tipoAtividadeId,
        String tipoAtividadeNome,
        String descricao,
        LocalDate dataAtividade,
        LocalDate dataInicio,
        LocalDate dataTermino,
        StatusAtividade status,
        BigDecimal pontuacao,
        LocalDateTime dataCriacao,
        LocalDateTime dataAtualizacao,
        LocalDate prazoOrientador,
        LocalDate prazoComissao,
        LocalDate prazoCoordenador,
        boolean arquivadaPelaSecretaria
) {
}
