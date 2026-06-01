package br.com.apo_backend.config;

import br.com.apo_backend.entity.*;
import br.com.apo_backend.enums.RoleProfessor;
import br.com.apo_backend.enums.RoleSistema;
import br.com.apo_backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Set;

@Configuration
@RequiredArgsConstructor
public class DataLoader {
    private final UsuarioRepository usuarioRepository;
    private final ProfessorRepository professorRepository;
    private final AlunoRepository alunoRepository;
    private final TipoAtividadeRepository tipoAtividadeRepository;

    @Bean
    CommandLineRunner seedData() {
        return args -> {
            Usuario admin = usuario("admin@apo.local", "Admin APO", Set.of(RoleSistema.ROLE_ADMIN));
            Usuario secretaria = usuario("secretaria@apo.local", "Secretaria APO", Set.of(RoleSistema.ROLE_SECRETARIA));
            Usuario orientadorUsuario = usuario("orientador@apo.local", "Prof. Orientador",
                    Set.of(RoleSistema.ROLE_PROFESSOR, RoleSistema.ROLE_ORIENTADOR));
            Usuario professorUsuario = usuario("professor@apo.local", "Professor PPGCA",
                    Set.of(RoleSistema.ROLE_PROFESSOR));
            Usuario comissaoUsuario = usuario("comissao@apo.local", "Prof. Comissao",
                    Set.of(RoleSistema.ROLE_PROFESSOR, RoleSistema.ROLE_COMISSAO));
            Usuario coordenadorUsuario = usuario("coordenador@apo.local", "Coordenador APO",
                    Set.of(RoleSistema.ROLE_PROFESSOR, RoleSistema.ROLE_COORDENADOR));
            Usuario alunoUsuario = usuario("aluno@apo.local", "Aluno Mestrando", Set.of(RoleSistema.ROLE_ALUNO));

            Professor orientador = professor(orientadorUsuario, Set.of(RoleProfessor.PROFESSOR, RoleProfessor.ORIENTADOR));
            professor(professorUsuario, Set.of(RoleProfessor.PROFESSOR));
            professor(comissaoUsuario, Set.of(RoleProfessor.PROFESSOR, RoleProfessor.COMISSAO));
            professor(coordenadorUsuario, Set.of(RoleProfessor.PROFESSOR, RoleProfessor.COORDENADOR));
            usuarioRepository.save(admin);
            usuarioRepository.save(secretaria);

            alunoRepository.findByUsuario(alunoUsuario).orElseGet(() -> {
                Aluno aluno = new Aluno();
                aluno.setUsuario(alunoUsuario);
                aluno.setNome(alunoUsuario.getNome());
                aluno.setDataIngresso(LocalDate.now().minusMonths(6));
                aluno.setDataPrevistaDefesa(LocalDate.now().plusYears(1));
                aluno.setOrientador(orientador);
                return alunoRepository.save(aluno);
            });

            tipo("Participacao em evento", "Participacao com apresentacao de trabalho", new BigDecimal("4.00"));
            tipo("Publicacao de artigo", "Artigo publicado ou aceito", new BigDecimal("8.00"));
            tipo("Seminario PPGCA", "Seminario interno do programa", new BigDecimal("2.00"));
        };
    }

    private Usuario usuario(String email, String nome, Set<RoleSistema> roles) {
        return usuarioRepository.findByEmail(email).orElseGet(() -> {
            Usuario usuario = new Usuario();
            usuario.setEmail(email);
            usuario.setNome(nome);
            usuario.setRoles(roles);
            return usuarioRepository.save(usuario);
        });
    }

    private Professor professor(Usuario usuario, Set<RoleProfessor> roles) {
        return professorRepository.findByUsuario(usuario).orElseGet(() -> {
            Professor professor = new Professor();
            professor.setUsuario(usuario);
            professor.setNome(usuario.getNome());
            professor.setEmail(usuario.getEmail());
            professor.setRolesProfessor(roles);
            return professorRepository.save(professor);
        });
    }

    private void tipo(String nome, String descricao, BigDecimal pontuacao) {
        if (tipoAtividadeRepository.findAll().stream().noneMatch(tipo -> tipo.getNome().equalsIgnoreCase(nome))) {
            TipoAtividade tipo = new TipoAtividade();
            tipo.setNome(nome);
            tipo.setDescricao(descricao);
            tipo.setPontuacao(pontuacao);
            tipoAtividadeRepository.save(tipo);
        }
    }
}
