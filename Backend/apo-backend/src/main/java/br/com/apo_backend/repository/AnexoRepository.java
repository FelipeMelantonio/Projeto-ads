package br.com.apo_backend.repository;

import br.com.apo_backend.entity.Anexo;
import br.com.apo_backend.entity.AtividadeAPO;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AnexoRepository extends JpaRepository<Anexo, Long> {
    List<Anexo> findByAtividade(AtividadeAPO atividade);
}
