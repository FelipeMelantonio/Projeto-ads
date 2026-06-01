package br.com.apo_backend.controller;

import br.com.apo_backend.dto.UsuarioResponse;
import br.com.apo_backend.dto.AlunoResponse;
import br.com.apo_backend.dto.ProfessorResponse;
import br.com.apo_backend.mapper.EntityMapper;
import br.com.apo_backend.repository.AlunoRepository;
import br.com.apo_backend.repository.ProfessorRepository;
import br.com.apo_backend.security.CurrentUserService;
import br.com.apo_backend.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Set;

@RestController
@RequestMapping("/api/me")
@RequiredArgsConstructor
public class MeController {
    private final CurrentUserService currentUserService;
    private final EntityMapper mapper;
    private final AlunoRepository alunoRepository;
    private final ProfessorRepository professorRepository;

    @GetMapping
    public UsuarioResponse me() {
        return mapper.toResponse(currentUserService.currentUser());
    }

    @GetMapping("/roles")
    public Set<String> roles() {
        return currentUserService.currentAuthorities();
    }

    @GetMapping("/aluno")
    public AlunoResponse aluno() {
        return alunoRepository.findByUsuario(currentUserService.currentUser())
                .map(mapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Aluno do usuario atual nao encontrado"));
    }

    @GetMapping("/professor")
    public ProfessorResponse professor() {
        return professorRepository.findByUsuario(currentUserService.currentUser())
                .map(mapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Professor do usuario atual nao encontrado"));
    }
}
