package br.com.apo_backend.repository;

import br.com.apo_backend.entity.Aluno;
import br.com.apo_backend.entity.AtividadeAPO;
import br.com.apo_backend.entity.Professor;
import br.com.apo_backend.enums.StatusAtividade;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

public interface AtividadeAPORepository extends JpaRepository<AtividadeAPO, Long> {
    Page<AtividadeAPO> findByAluno(Aluno aluno, Pageable pageable);
    Page<AtividadeAPO> findByStatusIn(Collection<StatusAtividade> statuses, Pageable pageable);
    Page<AtividadeAPO> findByAlunoOrientadorAndStatus(Professor orientador, StatusAtividade status, Pageable pageable);
    List<AtividadeAPO> findByAlunoAndStatus(Aluno aluno, StatusAtividade status);
    List<AtividadeAPO> findByPrazoOrientadorBeforeOrPrazoComissaoBeforeOrPrazoCoordenadorBefore(LocalDate a, LocalDate b, LocalDate c);
}
