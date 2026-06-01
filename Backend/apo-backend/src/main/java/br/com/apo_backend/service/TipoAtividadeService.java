package br.com.apo_backend.service;

import br.com.apo_backend.dto.TipoAtividadeRequest;
import br.com.apo_backend.dto.TipoAtividadeResponse;
import br.com.apo_backend.entity.TipoAtividade;
import br.com.apo_backend.exception.ResourceNotFoundException;
import br.com.apo_backend.mapper.EntityMapper;
import br.com.apo_backend.repository.TipoAtividadeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TipoAtividadeService {
    private final TipoAtividadeRepository repository;
    private final EntityMapper mapper;

    @Transactional
    public TipoAtividadeResponse create(TipoAtividadeRequest request) {
        TipoAtividade tipo = new TipoAtividade();
        apply(tipo, request);
        return mapper.toResponse(repository.save(tipo));
    }

    @Transactional(readOnly = true)
    public Page<TipoAtividadeResponse> list(Pageable pageable) {
        return repository.findAll(pageable).map(mapper::toResponse);
    }

    @Transactional(readOnly = true)
    public TipoAtividadeResponse get(Long id) {
        return mapper.toResponse(find(id));
    }

    @Transactional
    public TipoAtividadeResponse update(Long id, TipoAtividadeRequest request) {
        TipoAtividade tipo = find(id);
        apply(tipo, request);
        return mapper.toResponse(repository.save(tipo));
    }

    @Transactional
    public void delete(Long id) {
        TipoAtividade tipo = find(id);
        tipo.setAtivo(false);
        repository.save(tipo);
    }

    public TipoAtividade find(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Tipo de atividade nao encontrado"));
    }

    private void apply(TipoAtividade tipo, TipoAtividadeRequest request) {
        tipo.setNome(request.nome());
        tipo.setDescricao(request.descricao());
        tipo.setPontuacao(request.pontuacao());
        tipo.setAtivo(request.ativo());
    }
}
