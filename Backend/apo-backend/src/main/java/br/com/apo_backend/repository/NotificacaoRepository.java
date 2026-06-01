package br.com.apo_backend.repository;

import br.com.apo_backend.entity.Notificacao;
import br.com.apo_backend.entity.Usuario;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificacaoRepository extends JpaRepository<Notificacao, Long> {
    Page<Notificacao> findByUsuarioOrderByDataCriacaoDesc(Usuario usuario, Pageable pageable);
}
