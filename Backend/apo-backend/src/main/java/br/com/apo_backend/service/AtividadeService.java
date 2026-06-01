package br.com.apo_backend.service;

import br.com.apo_backend.dto.*;
import br.com.apo_backend.entity.*;
import br.com.apo_backend.enums.*;
import br.com.apo_backend.exception.BusinessException;
import br.com.apo_backend.exception.ForbiddenException;
import br.com.apo_backend.exception.InvalidStatusException;
import br.com.apo_backend.exception.ResourceNotFoundException;
import br.com.apo_backend.mapper.EntityMapper;
import br.com.apo_backend.repository.*;
import br.com.apo_backend.security.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AtividadeService {
    private final AtividadeAPORepository repository;
    private final AnexoRepository anexoRepository;
    private final AvaliacaoRepository avaliacaoRepository;
    private final AlunoRepository alunoRepository;
    private final ProfessorRepository professorRepository;
    private final AlunoService alunoService;
    private final TipoAtividadeService tipoAtividadeService;
    private final NotificacaoService notificacaoService;
    private final CurrentUserService currentUserService;
    private final EntityMapper mapper;

    @Value("${app.uploads-dir}")
    private String uploadsDir;

    @Transactional
    public AtividadeResponse create(AtividadeRequest request) {
        Usuario atual = currentUserService.currentUser();
        Aluno aluno = alunoService.find(request.alunoId());
        if (!isAdminOrSecretaria() && !aluno.getUsuario().getId().equals(atual.getId())) {
            throw new ForbiddenException("Aluno so pode submeter atividade propria");
        }
        TipoAtividade tipo = tipoAtividadeService.find(request.tipoAtividadeId());
        AtividadeAPO atividade = new AtividadeAPO();
        atividade.setAluno(aluno);
        atividade.setTipoAtividade(tipo);
        atividade.setDescricao(request.descricao());
        atividade.setDataAtividade(request.dataAtividade());
        atividade.setDataInicio(request.dataInicio());
        atividade.setDataTermino(request.dataTermino());
        atividade.setStatus(StatusAtividade.EM_AVALIACAO_ORIENTADOR);
        atividade.setPontuacao(tipo.getPontuacao());
        atividade.setPrazoOrientador(LocalDate.now().plusDays(7));
        AtividadeAPO saved = repository.save(atividade);
        if (aluno.getOrientador() != null) {
            notificacaoService.criar(aluno.getOrientador().getUsuario(), "Nova APO pendente de avaliacao do orientador: " + saved.getId());
        }
        return mapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public Page<AtividadeResponse> list(Pageable pageable) {
        return repository.findAll(pageable).map(mapper::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<AtividadeResponse> minhas(Pageable pageable) {
        Usuario atual = currentUserService.currentUser();
        Aluno aluno = alunoRepository.findByUsuario(atual)
                .orElseThrow(() -> new ForbiddenException("Usuario atual nao e aluno"));
        return repository.findByAluno(aluno, pageable).map(mapper::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<AtividadeResponse> pendentes(Pageable pageable) {
        Usuario atual = currentUserService.currentUser();
        Set<String> authorities = currentUserService.currentAuthorities();
        if (authorities.contains("ROLE_ORIENTADOR")) {
            return professorRepository.findByUsuario(atual)
                    .map(professor -> repository.findByAlunoOrientadorAndStatus(professor, StatusAtividade.EM_AVALIACAO_ORIENTADOR, pageable))
                    .orElse(Page.empty(pageable))
                    .map(mapper::toResponse);
        }
        if (authorities.contains("ROLE_COMISSAO")) {
            return repository.findByStatusIn(List.of(StatusAtividade.EM_AVALIACAO_COMISSAO), pageable).map(mapper::toResponse);
        }
        if (authorities.contains("ROLE_COORDENADOR")) {
            return repository.findByStatusIn(List.of(StatusAtividade.EM_AVALIACAO_COORDENADOR), pageable).map(mapper::toResponse);
        }
        if (authorities.contains("ROLE_SECRETARIA") || authorities.contains("ROLE_ADMIN")) {
            return repository.findByStatusIn(List.of(StatusAtividade.APROVADA, StatusAtividade.REJEITADA_ORIENTADOR,
                    StatusAtividade.REJEITADA_COMISSAO, StatusAtividade.REPROVADA), pageable).map(mapper::toResponse);
        }
        return Page.empty(pageable);
    }

    @Transactional(readOnly = true)
    public AtividadeResponse get(Long id) {
        AtividadeAPO atividade = find(id);
        assertCanRead(atividade);
        return mapper.toResponse(atividade);
    }

    @Transactional(readOnly = true)
    public StatusAtividadeResponse status(Long id) {
        AtividadeAPO atividade = find(id);
        assertCanRead(atividade);
        return new StatusAtividadeResponse(atividade.getId(), atividade.getStatus());
    }

    @Transactional
    public AnexoResponse anexar(Long id, MultipartFile file) {
        AtividadeAPO atividade = find(id);
        Usuario atual = currentUserService.currentUser();
        if (!atividade.getAluno().getUsuario().getId().equals(atual.getId()) && !isAdminOrSecretaria()) {
            throw new ForbiddenException("Nao e permitido anexar arquivo em atividade de outro aluno");
        }
        try {
            Files.createDirectories(Path.of(uploadsDir));
            String storedName = id + "-" + System.currentTimeMillis() + "-" + file.getOriginalFilename();
            Path target = Path.of(uploadsDir, storedName);
            Files.copy(file.getInputStream(), target);
            Anexo anexo = new Anexo();
            anexo.setAtividade(atividade);
            anexo.setNomeArquivo(file.getOriginalFilename());
            anexo.setTipoArquivo(file.getContentType() == null ? "application/octet-stream" : file.getContentType());
            anexo.setCaminhoArquivo(target.toString());
            return mapper.toResponse(anexoRepository.save(anexo));
        } catch (IOException ex) {
            throw new BusinessException("Erro ao salvar anexo: " + ex.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public List<AnexoResponse> anexos(Long id) {
        AtividadeAPO atividade = find(id);
        assertCanRead(atividade);
        return anexoRepository.findByAtividade(atividade).stream().map(mapper::toResponse).toList();
    }

    @Transactional
    public AtividadeResponse avaliarOrientador(Long id, AvaliacaoRequest request) {
        AtividadeAPO atividade = find(id);
        ensureStatus(atividade, StatusAtividade.EM_AVALIACAO_ORIENTADOR);
        Usuario atual = currentUserService.currentUser();
        if (atividade.getAluno().getOrientador() == null || !atividade.getAluno().getOrientador().getUsuario().getId().equals(atual.getId())) {
            throw new ForbiddenException("Somente o orientador do aluno pode avaliar esta etapa");
        }
        registrarAvaliacao(atividade, atual, EtapaAvaliacao.ORIENTADOR, request);
        if (request.decisao() == DecisaoAvaliacao.REPROVADO) {
            requireJustificativa(request);
            atividade.setStatus(StatusAtividade.REJEITADA_ORIENTADOR);
            notificacaoService.criar(atividade.getAluno().getUsuario(), "APO rejeitada pelo orientador: " + atividade.getId());
        } else {
            atividade.setStatus(StatusAtividade.EM_AVALIACAO_COMISSAO);
            atividade.setPrazoComissao(LocalDate.now().plusDays(7));
        }
        return mapper.toResponse(repository.save(atividade));
    }

    @Transactional
    public AtividadeResponse avaliarComissao(Long id, AvaliacaoRequest request) {
        AtividadeAPO atividade = find(id);
        ensureStatus(atividade, StatusAtividade.EM_AVALIACAO_COMISSAO);
        Usuario atual = currentUserService.currentUser();
        avaliacaoRepository.findByAtividadeAndAvaliadorAndEtapa(atividade, atual, EtapaAvaliacao.COMISSAO)
                .ifPresent(a -> { throw new BusinessException("Membro da comissao ja avaliou esta atividade"); });
        if (request.decisao() == DecisaoAvaliacao.REPROVADO) {
            requireJustificativa(request);
        }
        registrarAvaliacao(atividade, atual, EtapaAvaliacao.COMISSAO, request);
        if (avaliacaoRepository.countByAtividadeAndEtapa(atividade, EtapaAvaliacao.COMISSAO) >= 3) {
            atividade.setStatus(StatusAtividade.EM_AVALIACAO_COORDENADOR);
            atividade.setPrazoCoordenador(LocalDate.now().plusDays(7));
        }
        return mapper.toResponse(repository.save(atividade));
    }

    @Transactional
    public AtividadeResponse avaliarCoordenador(Long id, AvaliacaoRequest request) {
        AtividadeAPO atividade = find(id);
        ensureStatus(atividade, StatusAtividade.EM_AVALIACAO_COORDENADOR);
        Usuario atual = currentUserService.currentUser();
        registrarAvaliacao(atividade, atual, EtapaAvaliacao.COORDENADOR, request);
        if (request.decisao() == DecisaoAvaliacao.REPROVADO) {
            requireJustificativa(request);
            atividade.setStatus(StatusAtividade.REPROVADA);
        } else {
            atividade.setStatus(StatusAtividade.APROVADA);
            atividade.setPontuacao(atividade.getTipoAtividade().getPontuacao());
            atividade = repository.save(atividade);
            alunoService.marcarCumpridaSeAtingiuPontuacao(atividade.getAluno());
        }
        return mapper.toResponse(repository.save(atividade));
    }

    @Transactional
    public AtividadeResponse arquivar(Long id) {
        AtividadeAPO atividade = find(id);
        if (atividade.getStatus() != StatusAtividade.APROVADA && atividade.getStatus() != StatusAtividade.REPROVADA) {
            throw new InvalidStatusException("Somente atividade finalizada pode ser arquivada");
        }
        atividade.setArquivadaPelaSecretaria(true);
        atividade.setStatus(StatusAtividade.ARQUIVADA);
        return mapper.toResponse(repository.save(atividade));
    }

    @Transactional(readOnly = true)
    public Page<PendenciaResponse> pendencias(Pageable pageable) {
        Page<AtividadeAPO> page = repository.findByStatusIn(List.of(StatusAtividade.EM_AVALIACAO_ORIENTADOR,
                StatusAtividade.EM_AVALIACAO_COMISSAO, StatusAtividade.EM_AVALIACAO_COORDENADOR), pageable);
        return page.map(this::toPendencia);
    }

    @Transactional(readOnly = true)
    public Page<PendenciaResponse> atrasos(Pageable pageable) {
        LocalDate hoje = LocalDate.now();
        List<PendenciaResponse> atrasos = repository.findByPrazoOrientadorBeforeOrPrazoComissaoBeforeOrPrazoCoordenadorBefore(hoje, hoje, hoje)
                .stream().map(this::toPendencia).toList();
        return new PageImpl<>(atrasos, pageable, atrasos.size());
    }

    public AtividadeAPO find(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Atividade nao encontrada"));
    }

    private Avaliacao registrarAvaliacao(AtividadeAPO atividade, Usuario avaliador, EtapaAvaliacao etapa, AvaliacaoRequest request) {
        Avaliacao avaliacao = new Avaliacao();
        avaliacao.setAtividade(atividade);
        avaliacao.setAvaliador(avaliador);
        avaliacao.setEtapa(etapa);
        avaliacao.setDecisao(request.decisao());
        avaliacao.setJustificativa(request.justificativa());
        return avaliacaoRepository.save(avaliacao);
    }

    private void ensureStatus(AtividadeAPO atividade, StatusAtividade expected) {
        if (atividade.getStatus() != expected) {
            throw new InvalidStatusException("Status atual nao permite esta operacao");
        }
    }

    private void requireJustificativa(AvaliacaoRequest request) {
        if (request.justificativa() == null || request.justificativa().isBlank()) {
            throw new BusinessException("Justificativa e obrigatoria em caso de reprovacao/rejeicao");
        }
    }

    private boolean isAdminOrSecretaria() {
        Set<String> auth = currentUserService.currentAuthorities();
        return auth.contains("ROLE_ADMIN") || auth.contains("ROLE_SECRETARIA");
    }

    private void assertCanRead(AtividadeAPO atividade) {
        Set<String> auth = currentUserService.currentAuthorities();
        if (auth.contains("ROLE_ADMIN") || auth.contains("ROLE_SECRETARIA") || auth.contains("ROLE_COORDENADOR") || auth.contains("ROLE_COMISSAO")) {
            return;
        }
        Usuario atual = currentUserService.currentUser();
        if (auth.contains("ROLE_ALUNO") && atividade.getAluno().getUsuario().getId().equals(atual.getId())) {
            return;
        }
        if (auth.contains("ROLE_ORIENTADOR")
                && atividade.getAluno().getOrientador() != null
                && atividade.getAluno().getOrientador().getUsuario().getId().equals(atual.getId())) {
            return;
        }
        throw new ForbiddenException("Nao e permitido consultar esta atividade");
    }

    private PendenciaResponse toPendencia(AtividadeAPO atividade) {
        LocalDate prazo = switch (atividade.getStatus()) {
            case EM_AVALIACAO_ORIENTADOR -> atividade.getPrazoOrientador();
            case EM_AVALIACAO_COMISSAO -> atividade.getPrazoComissao();
            case EM_AVALIACAO_COORDENADOR -> atividade.getPrazoCoordenador();
            default -> null;
        };
        return new PendenciaResponse(atividade.getId(), atividade.getAluno().getNome(), atividade.getStatus(), prazo);
    }
}
