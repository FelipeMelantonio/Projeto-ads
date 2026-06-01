package br.com.apo_backend.repository;

import br.com.apo_backend.entity.Professor;
import br.com.apo_backend.entity.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ProfessorRepository extends JpaRepository<Professor, Long> {
    Optional<Professor> findByUsuario(Usuario usuario);
}
