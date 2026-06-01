package br.com.apo_backend.controller;

import br.com.apo_backend.dto.PendenciaResponse;
import br.com.apo_backend.dto.PontuacaoAlunoResponse;
import br.com.apo_backend.service.AlunoService;
import br.com.apo_backend.service.AtividadeService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/relatorios")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('SECRETARIA','COORDENADOR','ADMIN')")
public class RelatorioController {
    private final AtividadeService atividadeService;
    private final AlunoService alunoService;

    @GetMapping("/pendencias")
    public Page<PendenciaResponse> pendencias(Pageable pageable) {
        return atividadeService.pendencias(pageable);
    }

    @GetMapping("/atrasos")
    public Page<PendenciaResponse> atrasos(Pageable pageable) {
        return atividadeService.atrasos(pageable);
    }

    @GetMapping("/alunos-pontuacao")
    public Page<PontuacaoAlunoResponse> alunosPontuacao(Pageable pageable) {
        return alunoService.list(pageable).map(aluno -> alunoService.pontuacao(aluno.id()));
    }
}
