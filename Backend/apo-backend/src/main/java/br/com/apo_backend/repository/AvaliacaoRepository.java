package br.com.apo_backend.repository;

import br.com.apo_backend.entity.AtividadeAPO;
import br.com.apo_backend.entity.Avaliacao;
import br.com.apo_backend.entity.Usuario;
import br.com.apo_backend.enums.EtapaAvaliacao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AvaliacaoRepository extends JpaRepository<Avaliacao, Long> {
    long countByAtividadeAndEtapa(AtividadeAPO atividade, EtapaAvaliacao etapa);
    Optional<Avaliacao> findByAtividadeAndAvaliadorAndEtapa(AtividadeAPO atividade, Usuario avaliador, EtapaAvaliacao etapa);
    List<Avaliacao> findByAtividade(AtividadeAPO atividade);
}
