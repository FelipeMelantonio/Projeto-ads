package br.com.apo_backend.controller;

import br.com.apo_backend.dto.AlunoRequest;
import br.com.apo_backend.dto.AlunoResponse;
import br.com.apo_backend.dto.PontuacaoAlunoResponse;
import br.com.apo_backend.service.AlunoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/alunos")
@RequiredArgsConstructor
public class AlunoController {
    private final AlunoService service;

    @PostMapping
    @PreAuthorize("hasAnyRole('SECRETARIA','ADMIN')")
    public AlunoResponse create(@Valid @RequestBody AlunoRequest request) {
        return service.create(request);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SECRETARIA','COORDENADOR','ADMIN')")
    public Page<AlunoResponse> list(Pageable pageable) {
        return service.list(pageable);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ALUNO','ORIENTADOR','SECRETARIA','COORDENADOR','ADMIN')")
    public AlunoResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SECRETARIA','ADMIN')")
    public AlunoResponse update(@PathVariable Long id, @Valid @RequestBody AlunoRequest request) {
        return service.update(id, request);
    }

    @GetMapping("/{id}/pontuacao")
    @PreAuthorize("hasAnyRole('ALUNO','SECRETARIA','COORDENADOR','ADMIN')")
    public PontuacaoAlunoResponse pontuacao(@PathVariable Long id) {
        return service.pontuacao(id);
    }

    @PatchMapping("/{id}/registrar-cumprimento-apo")
    @PreAuthorize("hasAnyRole('SECRETARIA','ADMIN')")
    public AlunoResponse registrarCumprimento(@PathVariable Long id) {
        return service.registrarCumprimento(id);
    }
}
