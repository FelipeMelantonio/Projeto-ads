package br.com.apo_backend.controller;

import br.com.apo_backend.dto.*;
import br.com.apo_backend.service.AtividadeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/atividades")
@RequiredArgsConstructor
public class AtividadeController {
    private final AtividadeService service;

    @PostMapping
    @PreAuthorize("hasAnyRole('ALUNO','SECRETARIA','ADMIN')")
    public AtividadeResponse create(@Valid @RequestBody AtividadeRequest request) {
        return service.create(request);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SECRETARIA','COORDENADOR','ADMIN')")
    public Page<AtividadeResponse> list(Pageable pageable) {
        return service.list(pageable);
    }

    @GetMapping("/minhas")
    @PreAuthorize("hasAnyRole('ALUNO','ADMIN')")
    public Page<AtividadeResponse> minhas(Pageable pageable) {
        return service.minhas(pageable);
    }

    @GetMapping("/pendentes")
    @PreAuthorize("hasAnyRole('ORIENTADOR','COMISSAO','COORDENADOR','SECRETARIA','ADMIN')")
    public Page<AtividadeResponse> pendentes(Pageable pageable) {
        return service.pendentes(pageable);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ALUNO','ORIENTADOR','COMISSAO','COORDENADOR','SECRETARIA','ADMIN')")
    public AtividadeResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    @GetMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ALUNO','ORIENTADOR','COMISSAO','COORDENADOR','SECRETARIA','ADMIN')")
    public StatusAtividadeResponse status(@PathVariable Long id) {
        return service.status(id);
    }

    @PostMapping("/{id}/anexos")
    @PreAuthorize("hasAnyRole('ALUNO','SECRETARIA','ADMIN')")
    public AnexoResponse anexar(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
        return service.anexar(id, file);
    }

    @GetMapping("/{id}/anexos")
    @PreAuthorize("hasAnyRole('ALUNO','ORIENTADOR','COMISSAO','COORDENADOR','SECRETARIA','ADMIN')")
    public List<AnexoResponse> anexos(@PathVariable Long id) {
        return service.anexos(id);
    }

    @PostMapping("/{id}/avaliar-orientador")
    @PreAuthorize("hasAnyRole('ORIENTADOR','ADMIN')")
    public AtividadeResponse avaliarOrientador(@PathVariable Long id, @Valid @RequestBody AvaliacaoRequest request) {
        return service.avaliarOrientador(id, request);
    }

    @PostMapping("/{id}/avaliar-comissao")
    @PreAuthorize("hasAnyRole('COMISSAO','ADMIN')")
    public AtividadeResponse avaliarComissao(@PathVariable Long id, @Valid @RequestBody AvaliacaoRequest request) {
        return service.avaliarComissao(id, request);
    }

    @PostMapping("/{id}/avaliar-coordenador")
    @PreAuthorize("hasAnyRole('COORDENADOR','ADMIN')")
    public AtividadeResponse avaliarCoordenador(@PathVariable Long id, @Valid @RequestBody AvaliacaoRequest request) {
        return service.avaliarCoordenador(id, request);
    }

    @PatchMapping("/{id}/arquivar")
    @PreAuthorize("hasAnyRole('SECRETARIA','ADMIN')")
    public AtividadeResponse arquivar(@PathVariable Long id) {
        return service.arquivar(id);
    }
}
