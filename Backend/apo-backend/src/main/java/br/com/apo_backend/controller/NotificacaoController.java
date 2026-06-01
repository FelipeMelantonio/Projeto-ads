package br.com.apo_backend.controller;

import br.com.apo_backend.dto.NotificacaoResponse;
import br.com.apo_backend.service.NotificacaoService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/notificacoes")
@RequiredArgsConstructor
public class NotificacaoController {
    private final NotificacaoService service;

    @GetMapping
    public Page<NotificacaoResponse> minhas(Pageable pageable) {
        return service.minhas(pageable);
    }

    @PatchMapping("/{id}/lida")
    public NotificacaoResponse lida(@PathVariable Long id) {
        return service.marcarLida(id);
    }
}
