package br.com.apo_backend.repository;

import br.com.apo_backend.entity.Aluno;
import br.com.apo_backend.entity.Professor;
import br.com.apo_backend.entity.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AlunoRepository extends JpaRepository<Aluno, Long> {
    Optional<Aluno> findByUsuario(Usuario usuario);
    List<Aluno> findByOrientador(Professor orientador);
}
