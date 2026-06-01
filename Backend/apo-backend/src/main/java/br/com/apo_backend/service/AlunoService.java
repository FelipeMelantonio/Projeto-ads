package br.com.apo_backend.service;

import br.com.apo_backend.dto.AlunoRequest;
import br.com.apo_backend.dto.AlunoResponse;
import br.com.apo_backend.dto.PontuacaoAlunoResponse;
import br.com.apo_backend.entity.Aluno;
import br.com.apo_backend.entity.AtividadeAPO;
import br.com.apo_backend.enums.StatusAtividade;
import br.com.apo_backend.exception.BusinessException;
import br.com.apo_backend.exception.ResourceNotFoundException;
import br.com.apo_backend.mapper.EntityMapper;
import br.com.apo_backend.repository.AlunoRepository;
import br.com.apo_backend.repository.AtividadeAPORepository;
import br.com.apo_backend.security.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class AlunoService {
    public static final BigDecimal PONTUACAO_MINIMA = new BigDecimal("12.00");

    private final AlunoRepository repository;
    private final AtividadeAPORepository atividadeRepository;
    private final UsuarioService usuarioService;
    private final ProfessorService professorService;
    private final CurrentUserService currentUserService;
    private final EntityMapper mapper;

    @Transactional
    public AlunoResponse create(AlunoRequest request) {
        Aluno aluno = new Aluno();
        apply(aluno, request);
        return mapper.toResponse(repository.save(aluno));
    }

    @Transactional(readOnly = true)
    public Page<AlunoResponse> list(Pageable pageable) {
        return repository.findAll(pageable).map(mapper::toResponse);
    }

    @Transactional(readOnly = true)
    public AlunoResponse get(Long id) {
        Aluno aluno = find(id);
        assertCanRead(aluno);
        return mapper.toResponse(aluno);
    }

    @Transactional
    public AlunoResponse update(Long id, AlunoRequest request) {
        Aluno aluno = find(id);
        apply(aluno, request);
        return mapper.toResponse(repository.save(aluno));
    }

    @Transactional(readOnly = true)
    public PontuacaoAlunoResponse pontuacao(Long id) {
        Aluno aluno = find(id);
        assertCanRead(aluno);
        BigDecimal total = totalAprovado(aluno);
        return new PontuacaoAlunoResponse(aluno.getId(), aluno.getNome(), total, aluno.isApoCumprida(), PONTUACAO_MINIMA);
    }

    @Transactional
    public AlunoResponse registrarCumprimento(Long id) {
        Aluno aluno = find(id);
        if (totalAprovado(aluno).compareTo(PONTUACAO_MINIMA) < 0) {
            throw new BusinessException("Aluno ainda nao atingiu 12 pontos");
        }
        aluno.setApoCumprida(true);
        aluno.setDataCumprimentoApo(LocalDate.now());
        return mapper.toResponse(repository.save(aluno));
    }

    @Transactional
    public void marcarCumpridaSeAtingiuPontuacao(Aluno aluno) {
        if (!aluno.isApoCumprida() && totalAprovado(aluno).compareTo(PONTUACAO_MINIMA) >= 0) {
            aluno.setApoCumprida(true);
            repository.save(aluno);
        }
    }

    public Aluno find(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Aluno nao encontrado"));
    }

    public BigDecimal totalAprovado(Aluno aluno) {
        return atividadeRepository.findByAlunoAndStatus(aluno, StatusAtividade.APROVADA).stream()
                .map(AtividadeAPO::getPontuacao)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private void apply(Aluno aluno, AlunoRequest request) {
        aluno.setUsuario(usuarioService.find(request.usuarioId()));
        aluno.setNome(request.nome());
        aluno.setDataIngresso(request.dataIngresso());
        aluno.setDataPrevistaDefesa(request.dataPrevistaDefesa());
        aluno.setOrientador(request.orientadorId() == null ? null : professorService.find(request.orientadorId()));
    }

    private void assertCanRead(Aluno aluno) {
        var authorities = currentUserService.currentAuthorities();
        if (authorities.contains("ROLE_ADMIN") || authorities.contains("ROLE_SECRETARIA") || authorities.contains("ROLE_COORDENADOR")) {
            return;
        }
        var atual = currentUserService.currentUser();
        if (authorities.contains("ROLE_ALUNO") && aluno.getUsuario().getId().equals(atual.getId())) {
            return;
        }
        if (authorities.contains("ROLE_ORIENTADOR")
                && aluno.getOrientador() != null
                && aluno.getOrientador().getUsuario().getId().equals(atual.getId())) {
            return;
        }
        throw new br.com.apo_backend.exception.ForbiddenException("Nao e permitido consultar dados deste aluno");
    }
}
