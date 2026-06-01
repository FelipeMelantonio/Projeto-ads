package br.com.apo_backend.service;

import br.com.apo_backend.dto.UsuarioRequest;
import br.com.apo_backend.dto.UsuarioResponse;
import br.com.apo_backend.entity.Usuario;
import br.com.apo_backend.exception.ResourceNotFoundException;
import br.com.apo_backend.mapper.EntityMapper;
import br.com.apo_backend.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UsuarioService {
    private final UsuarioRepository repository;
    private final EntityMapper mapper;

    @Transactional
    public UsuarioResponse create(UsuarioRequest request) {
        Usuario usuario = new Usuario();
        apply(usuario, request);
        return mapper.toResponse(repository.save(usuario));
    }

    @Transactional(readOnly = true)
    public Page<UsuarioResponse> list(Pageable pageable) {
        return repository.findAll(pageable).map(mapper::toResponse);
    }

    @Transactional(readOnly = true)
    public UsuarioResponse get(Long id) {
        return mapper.toResponse(find(id));
    }

    @Transactional
    public UsuarioResponse update(Long id, UsuarioRequest request) {
        Usuario usuario = find(id);
        apply(usuario, request);
        return mapper.toResponse(repository.save(usuario));
    }

    @Transactional
    public void delete(Long id) {
        Usuario usuario = find(id);
        usuario.setAtivo(false);
        repository.save(usuario);
    }

    public Usuario find(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Usuario nao encontrado"));
    }

    private void apply(Usuario usuario, UsuarioRequest request) {
        usuario.setKeycloakId(request.keycloakId());
        usuario.setNome(request.nome());
        usuario.setEmail(request.email());
        usuario.setAtivo(request.ativo());
        usuario.setRoles(request.roles());
    }
}
