import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, Clock, XCircle, ArrowRight } from "lucide-react";
import { api, Atividade } from "@/lib/api";
import { toast } from "sonner";

const statusLabels: Record<string, { label: string; class: string }> = {
  EM_AVALIACAO_ORIENTADOR: { label: "Em avaliação pelo orientador", class: "status-review" },
  EM_AVALIACAO_COMISSAO: { label: "Em avaliação pela comissão", class: "status-review" },
  EM_AVALIACAO_COORDENADOR: { label: "Em avaliação pelo coordenador", class: "status-review" },
  APROVADA: { label: "Aprovada", class: "status-approved" },
  REJEITADA_ORIENTADOR: { label: "Rejeitada pelo orientador", class: "status-rejected" },
  REJEITADA_COMISSAO: { label: "Rejeitada pela comissão", class: "status-rejected" },
  REPROVADA: { label: "Reprovada", class: "status-rejected" },
  ARQUIVADA: { label: "Arquivada", class: "status-approved" },
};

const etapaStatus = (status: string, etapa: "orientador" | "comissao" | "coordenador") => {
  if (status === "REJEITADA_ORIENTADOR" && etapa === "orientador") return "rejeitado";
  if (status === "REJEITADA_COMISSAO" && etapa === "comissao") return "rejeitado";
  if (status === "REPROVADA" && etapa === "coordenador") return "rejeitado";
  if (["APROVADA", "ARQUIVADA"].includes(status)) return "aprovado";
  if (etapa === "orientador" && ["EM_AVALIACAO_COMISSAO", "EM_AVALIACAO_COORDENADOR"].includes(status)) return "aprovado";
  if (etapa === "comissao" && status === "EM_AVALIACAO_COORDENADOR") return "aprovado";
  return "pendente";
};

const etapaIcon = (status: string) => {
  if (status === "aprovado") return <CheckCircle size={14} className="text-success" />;
  if (status === "rejeitado") return <XCircle size={14} className="text-destructive" />;
  return <Clock size={14} className="text-muted-foreground" />;
};

const StatusAtividadesPage = () => {
  const [atividades, setAtividades] = useState<Atividade[]>([]);

  useEffect(() => {
    api.minhasAtividades()
      .then((page) => setAtividades(page.content))
      .catch((error) => toast.error(error instanceof Error ? error.message : "Erro ao carregar atividades"));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold font-heading mb-1">Status das Atividades</h1>
      <p className="wireframe-annotation mb-6">UC13 – Consultar Status da Atividade</p>

      <div className="space-y-4 max-w-2xl">
        {atividades.map((a) => {
          const s = statusLabels[a.status] ?? { label: a.status, class: "status-review" };
          const etapas = [
            { nome: "Orientador", status: etapaStatus(a.status, "orientador") },
            { nome: "Comissão", status: etapaStatus(a.status, "comissao") },
            { nome: "Coordenador", status: etapaStatus(a.status, "coordenador") },
          ];
          return (
            <Card key={a.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{a.tipoAtividadeNome}</CardTitle>
                  <span className={s.class}>{s.label}</span>
                </div>
                <p className="text-xs text-muted-foreground">Submetida em {a.dataAtividade}</p>
              </CardHeader>
              <CardContent>
                <Separator className="mb-3" />
                <p className="text-xs text-muted-foreground mb-2 font-medium">Fluxo de Avaliação</p>
                <div className="flex items-center gap-2 flex-wrap">
                  {etapas.map((etapa, i) => (
                    <div key={etapa.nome} className="flex items-center gap-2">
                      <div className="flex items-center gap-1.5 text-sm">
                        {etapaIcon(etapa.status)}
                        <span className={etapa.status === "pendente" ? "text-muted-foreground" : ""}>{etapa.nome}</span>
                      </div>
                      {i < etapas.length - 1 && <ArrowRight size={12} className="text-muted-foreground" />}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default StatusAtividadesPage;
