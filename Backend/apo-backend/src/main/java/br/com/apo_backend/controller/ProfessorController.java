package br.com.apo_backend.controller;

import br.com.apo_backend.dto.ProfessorRequest;
import br.com.apo_backend.dto.ProfessorResponse;
import br.com.apo_backend.enums.RoleProfessor;
import br.com.apo_backend.service.ProfessorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Set;

@RestController
@RequestMapping("/api/professores")
@RequiredArgsConstructor
public class ProfessorController {
    private final ProfessorService service;

    @PostMapping
    @PreAuthorize("hasAnyRole('SECRETARIA','ADMIN')")
    public ProfessorResponse create(@Valid @RequestBody ProfessorRequest request) {
        return service.create(request);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('PROFESSOR','SECRETARIA','COORDENADOR','ADMIN')")
    public Page<ProfessorResponse> list(Pageable pageable) {
        return service.list(pageable);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('PROFESSOR','SECRETARIA','COORDENADOR','ADMIN')")
    public ProfessorResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SECRETARIA','ADMIN')")
    public ProfessorResponse update(@PathVariable Long id, @Valid @RequestBody ProfessorRequest request) {
        return service.update(id, request);
    }

    @PatchMapping("/{id}/roles")
    @PreAuthorize("hasAnyRole('SECRETARIA','ADMIN')")
    public ProfessorResponse roles(@PathVariable Long id, @RequestBody Set<RoleProfessor> roles) {
        return service.updateRoles(id, roles);
    }
}
