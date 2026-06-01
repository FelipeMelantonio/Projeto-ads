package br.com.apo_backend.service;

import br.com.apo_backend.dto.ProfessorRequest;
import br.com.apo_backend.dto.ProfessorResponse;
import br.com.apo_backend.entity.Professor;
import br.com.apo_backend.enums.RoleProfessor;
import br.com.apo_backend.exception.ResourceNotFoundException;
import br.com.apo_backend.mapper.EntityMapper;
import br.com.apo_backend.repository.ProfessorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

@Service
@RequiredArgsConstructor
public class ProfessorService {
    private final ProfessorRepository repository;
    private final UsuarioService usuarioService;
    private final EntityMapper mapper;

    @Transactional
    public ProfessorResponse create(ProfessorRequest request) {
        Professor professor = new Professor();
        apply(professor, request);
        return mapper.toResponse(repository.save(professor));
    }

    @Transactional(readOnly = true)
    public Page<ProfessorResponse> list(Pageable pageable) {
        return repository.findAll(pageable).map(mapper::toResponse);
    }

    @Transactional(readOnly = true)
    public ProfessorResponse get(Long id) {
        return mapper.toResponse(find(id));
    }

    @Transactional
    public ProfessorResponse update(Long id, ProfessorRequest request) {
        Professor professor = find(id);
        apply(professor, request);
        return mapper.toResponse(repository.save(professor));
    }

    @Transactional
    public ProfessorResponse updateRoles(Long id, Set<RoleProfessor> roles) {
        Professor professor = find(id);
        professor.setRolesProfessor(roles);
        return mapper.toResponse(repository.save(professor));
    }

    public Professor find(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Professor nao encontrado"));
    }

    private void apply(Professor professor, ProfessorRequest request) {
        professor.setUsuario(usuarioService.find(request.usuarioId()));
        professor.setNome(request.nome());
        professor.setEmail(request.email());
        professor.setRolesProfessor(request.rolesProfessor());
        professor.setAtivo(request.ativo());
    }
}
