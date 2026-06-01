import { getAccessToken } from "@/lib/auth";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000";

export type Page<T> = {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
};

export type Usuario = {
  id: number;
  keycloakId?: string;
  nome: string;
  email: string;
  ativo: boolean;
  roles: string[];
};

export type Aluno = {
  id: number;
  usuarioId: number;
  nome: string;
  dataIngresso: string;
  dataPrevistaDefesa?: string;
  orientadorId?: number;
  orientadorNome?: string;
  apoCumprida: boolean;
  dataCumprimentoApo?: string;
};

export type Professor = {
  id: number;
  usuarioId: number;
  nome: string;
  email: string;
  rolesProfessor: string[];
  ativo: boolean;
};

export type TipoAtividade = {
  id: number;
  nome: string;
  descricao?: string;
  pontuacao: number;
  ativo: boolean;
};

export type Atividade = {
  id: number;
  alunoId: number;
  alunoNome: string;
  tipoAtividadeId: number;
  tipoAtividadeNome: string;
  descricao: string;
  dataAtividade: string;
  status: string;
  pontuacao: number;
  arquivadaPelaSecretaria: boolean;
};

export type PontuacaoAluno = {
  alunoId: number;
  alunoNome: string;
  pontuacaoTotal: number;
  apoCumprida: boolean;
  pontuacaoMinima: number;
};

export type Pendencia = {
  atividadeId: number;
  alunoNome: string;
  status: string;
  prazo?: string;
};

export type Notificacao = {
  id: number;
  usuarioId: number;
  mensagem: string;
  lida: boolean;
  dataCriacao: string;
};

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAccessToken();
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.message ?? `Erro HTTP ${response.status}`);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return response.json() as Promise<T>;
}

export const api = {
  me: () => apiFetch<Usuario>("/api/me"),
  meRoles: () => apiFetch<string[]>("/api/me/roles"),
  meAluno: () => apiFetch<Aluno>("/api/me/aluno"),
  meProfessor: () => apiFetch<Professor>("/api/me/professor"),
  usuarios: (page = 0) => apiFetch<Page<Usuario>>(`/api/usuarios?page=${page}&size=50`),
  criarUsuario: (body: unknown) => apiFetch<Usuario>("/api/usuarios", { method: "POST", body: JSON.stringify(body) }),
  alunos: (page = 0) => apiFetch<Page<Aluno>>(`/api/alunos?page=${page}&size=100`),
  criarAluno: (body: unknown) => apiFetch<Aluno>("/api/alunos", { method: "POST", body: JSON.stringify(body) }),
  pontuacaoAluno: (id: number) => apiFetch<PontuacaoAluno>(`/api/alunos/${id}/pontuacao`),
  registrarCumprimento: (id: number) => apiFetch<Aluno>(`/api/alunos/${id}/registrar-cumprimento-apo`, { method: "PATCH" }),
  professores: (page = 0) => apiFetch<Page<Professor>>(`/api/professores?page=${page}&size=100`),
  criarProfessor: (body: unknown) => apiFetch<Professor>("/api/professores", { method: "POST", body: JSON.stringify(body) }),
  atualizarRolesProfessor: (id: number, roles: string[]) => apiFetch<Professor>(`/api/professores/${id}/roles`, {
    method: "PATCH",
    body: JSON.stringify(roles),
  }),
  tiposAtividade: () => apiFetch<Page<TipoAtividade>>("/api/tipos-atividade?page=0&size=100"),
  criarAtividade: (body: unknown) => apiFetch<Atividade>("/api/atividades", { method: "POST", body: JSON.stringify(body) }),
  anexarAtividade: (id: number, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiFetch(`/api/atividades/${id}/anexos`, { method: "POST", body: formData });
  },
  minhasAtividades: () => apiFetch<Page<Atividade>>("/api/atividades/minhas?page=0&size=100"),
  atividadesPendentes: () => apiFetch<Page<Atividade>>("/api/atividades/pendentes?page=0&size=100"),
  avaliarOrientador: (id: number, body: unknown) => apiFetch<Atividade>(`/api/atividades/${id}/avaliar-orientador`, { method: "POST", body: JSON.stringify(body) }),
  avaliarComissao: (id: number, body: unknown) => apiFetch<Atividade>(`/api/atividades/${id}/avaliar-comissao`, { method: "POST", body: JSON.stringify(body) }),
  avaliarCoordenador: (id: number, body: unknown) => apiFetch<Atividade>(`/api/atividades/${id}/avaliar-coordenador`, { method: "POST", body: JSON.stringify(body) }),
  arquivarAtividade: (id: number) => apiFetch<Atividade>(`/api/atividades/${id}/arquivar`, { method: "PATCH" }),
  relatorioPendencias: () => apiFetch<Page<Pendencia>>("/api/relatorios/pendencias?page=0&size=100"),
  relatorioAtrasos: () => apiFetch<Page<Pendencia>>("/api/relatorios/atrasos?page=0&size=100"),
  relatorioPontuacao: () => apiFetch<Page<PontuacaoAluno>>("/api/relatorios/alunos-pontuacao?page=0&size=100"),
  notificacoes: () => apiFetch<Page<Notificacao>>("/api/notificacoes?page=0&size=50"),
  marcarNotificacaoLida: (id: number) => apiFetch<Notificacao>(`/api/notificacoes/${id}/lida`, { method: "PATCH" }),
};
