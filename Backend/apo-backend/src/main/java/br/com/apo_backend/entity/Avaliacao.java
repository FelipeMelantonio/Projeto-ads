package br.com.apo_backend.entity;

import br.com.apo_backend.enums.DecisaoAvaliacao;
import br.com.apo_backend.enums.EtapaAvaliacao;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "avaliacoes")
public class Avaliacao {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "atividade_id")
    private AtividadeAPO atividade;

    @ManyToOne(optional = false)
    @JoinColumn(name = "avaliador_id")
    private Usuario avaliador;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EtapaAvaliacao etapa;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DecisaoAvaliacao decisao;

    @Column(length = 2000)
    private String justificativa;

    @Column(nullable = false)
    private LocalDateTime dataAvaliacao = LocalDateTime.now();
}
