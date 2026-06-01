package br.com.apo_backend.mapper;

import br.com.apo_backend.dto.*;
import br.com.apo_backend.entity.*;
import org.springframework.stereotype.Component;

@Component
public class EntityMapper {
    public UsuarioResponse toResponse(Usuario usuario) {
        return new UsuarioResponse(usuario.getId(), usuario.getKeycloakId(), usuario.getNome(), usuario.getEmail(),
                usuario.isAtivo(), usuario.getRoles(), usuario.getDataCriacao());
    }

    public ProfessorResponse toResponse(Professor professor) {
        return new ProfessorResponse(professor.getId(), professor.getUsuario().getId(), professor.getNome(),
                professor.getEmail(), professor.getRolesProfessor(), professor.isAtivo());
    }

    public AlunoResponse toResponse(Aluno aluno) {
        Professor orientador = aluno.getOrientador();
        return new AlunoResponse(aluno.getId(), aluno.getUsuario().getId(), aluno.getNome(), aluno.getDataIngresso(),
                aluno.getDataPrevistaDefesa(), orientador == null ? null : orientador.getId(),
                orientador == null ? null : orientador.getNome(), aluno.isApoCumprida(), aluno.getDataCumprimentoApo());
    }

    public TipoAtividadeResponse toResponse(TipoAtividade tipo) {
        return new TipoAtividadeResponse(tipo.getId(), tipo.getNome(), tipo.getDescricao(), tipo.getPontuacao(), tipo.isAtivo());
    }

    public AtividadeResponse toResponse(AtividadeAPO atividade) {
        return new AtividadeResponse(atividade.getId(), atividade.getAluno().getId(), atividade.getAluno().getNome(),
                atividade.getTipoAtividade().getId(), atividade.getTipoAtividade().getNome(), atividade.getDescricao(),
                atividade.getDataAtividade(), atividade.getDataInicio(), atividade.getDataTermino(), atividade.getStatus(),
                atividade.getPontuacao(), atividade.getDataCriacao(), atividade.getDataAtualizacao(),
                atividade.getPrazoOrientador(), atividade.getPrazoComissao(), atividade.getPrazoCoordenador(),
                atividade.isArquivadaPelaSecretaria());
    }

    public AnexoResponse toResponse(Anexo anexo) {
        return new AnexoResponse(anexo.getId(), anexo.getAtividade().getId(), anexo.getNomeArquivo(),
                anexo.getTipoArquivo(), anexo.getCaminhoArquivo(), anexo.getDataUpload());
    }

    public NotificacaoResponse toResponse(Notificacao notificacao) {
        return new NotificacaoResponse(notificacao.getId(), notificacao.getUsuario().getId(),
                notificacao.getMensagem(), notificacao.isLida(), notificacao.getDataCriacao());
    }
}
