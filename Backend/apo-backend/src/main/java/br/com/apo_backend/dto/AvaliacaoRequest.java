package br.com.apo_backend.dto;

import br.com.apo_backend.enums.DecisaoAvaliacao;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AvaliacaoRequest(
        @NotNull DecisaoAvaliacao decisao,
        @Size(max = 2000) String justificativa
) {
}
