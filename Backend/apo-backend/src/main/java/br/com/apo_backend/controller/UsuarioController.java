package br.com.apo_backend.controller;

import br.com.apo_backend.dto.UsuarioRequest;
import br.com.apo_backend.dto.UsuarioResponse;
import br.com.apo_backend.service.UsuarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
public class UsuarioController {
    private final UsuarioService service;

    @PostMapping
    @PreAuthorize("hasAnyRole('SECRETARIA','ADMIN')")
    public UsuarioResponse create(@Valid @RequestBody UsuarioRequest request) {
        return service.create(request);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SECRETARIA','ADMIN')")
    public Page<UsuarioResponse> list(Pageable pageable) {
        return service.list(pageable);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SECRETARIA','ADMIN')")
    public UsuarioResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SECRETARIA','ADMIN')")
    public UsuarioResponse update(@PathVariable Long id, @Valid @RequestBody UsuarioRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SECRETARIA','ADMIN')")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
