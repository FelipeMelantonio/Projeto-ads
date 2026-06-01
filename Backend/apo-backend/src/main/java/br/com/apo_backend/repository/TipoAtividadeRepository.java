package br.com.apo_backend.repository;

import br.com.apo_backend.entity.TipoAtividade;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TipoAtividadeRepository extends JpaRepository<TipoAtividade, Long> {
}
