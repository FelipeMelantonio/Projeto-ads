package br.com.apo_backend.controller;

import br.com.apo_backend.dto.TipoAtividadeRequest;
import br.com.apo_backend.dto.TipoAtividadeResponse;
import br.com.apo_backend.service.TipoAtividadeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tipos-atividade")
@RequiredArgsConstructor
public class TipoAtividadeController {
    private final TipoAtividadeService service;

    @PostMapping
    @PreAuthorize("hasAnyRole('SECRETARIA','ADMIN')")
    public TipoAtividadeResponse create(@Valid @RequestBody TipoAtividadeRequest request) {
        return service.create(request);
    }

    @GetMapping
    public Page<TipoAtividadeResponse> list(Pageable pageable) {
        return service.list(pageable);
    }

    @GetMapping("/{id}")
    public TipoAtividadeResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SECRETARIA','ADMIN')")
    public TipoAtividadeResponse update(@PathVariable Long id, @Valid @RequestBody TipoAtividadeRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SECRETARIA','ADMIN')")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
