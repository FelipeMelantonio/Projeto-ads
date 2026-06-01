package br.com.apo_backend.service;

import br.com.apo_backend.dto.NotificacaoResponse;
import br.com.apo_backend.entity.Notificacao;
import br.com.apo_backend.entity.Usuario;
import br.com.apo_backend.exception.ForbiddenException;
import br.com.apo_backend.exception.ResourceNotFoundException;
import br.com.apo_backend.mapper.EntityMapper;
import br.com.apo_backend.repository.NotificacaoRepository;
import br.com.apo_backend.security.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class NotificacaoService {
    private final NotificacaoRepository repository;
    private final EntityMapper mapper;
    private final CurrentUserService currentUserService;

    @Transactional
    public void criar(Usuario usuario, String mensagem) {
        Notificacao notificacao = new Notificacao();
        notificacao.setUsuario(usuario);
        notificacao.setMensagem(mensagem);
        repository.save(notificacao);
    }

    @Transactional(readOnly = true)
    public Page<NotificacaoResponse> minhas(Pageable pageable) {
        return repository.findByUsuarioOrderByDataCriacaoDesc(currentUserService.currentUser(), pageable)
                .map(mapper::toResponse);
    }

    @Transactional
    public NotificacaoResponse marcarLida(Long id) {
        Usuario atual = currentUserService.currentUser();
        Notificacao notificacao = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notificacao nao encontrada"));
        if (!notificacao.getUsuario().getId().equals(atual.getId())) {
            throw new ForbiddenException("Nao e permitido alterar notificacao de outro usuario");
        }
        notificacao.setLida(true);
        return mapper.toResponse(repository.save(notificacao));
    }
}
