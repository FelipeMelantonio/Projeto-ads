import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { CheckCircle, XCircle } from "lucide-react";
import { api, Atividade } from "@/lib/api";

const AvaliarApoPage = () => {
  const { role } = useAuth();
  const [justificativa, setJustificativa] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [atividades, setAtividades] = useState<Atividade[]>([]);

  const loadPendentes = () => {
    api.atividadesPendentes()
      .then((page) => setAtividades(page.content))
      .catch((error) => toast.error(error instanceof Error ? error.message : "Erro ao carregar pendências"));
  };

  useEffect(() => {
    loadPendentes();
  }, []);

  const ucLabel = role === "orientador" ? "UC07" : role === "comissao" ? "UC08" : "UC09";
  const ucTitle = role === "orientador" ? "Avaliar APO (Orientador)" : role === "comissao" ? "Avaliar APO (Comissão Julgadora)" : "Avaliação Final da APO";

  const handleDecision = async (id: number, approved: boolean) => {
    if (!approved && !justificativa.trim()) {
      toast.error("Justificativa é obrigatória para reprovação.");
      return;
    }
    const body = {
      decisao: approved ? "APROVADO" : "REPROVADO",
      justificativa,
    };
    try {
      if (role === "orientador") await api.avaliarOrientador(id, body);
      if (role === "comissao") await api.avaliarComissao(id, body);
      if (role === "coordenador") await api.avaliarCoordenador(id, body);
      toast.success(approved ? "Atividade aprovada." : "Atividade reprovada.");
      setSelectedId(null);
      setJustificativa("");
      loadPendentes();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao avaliar APO");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold font-heading mb-1">{ucTitle}</h1>
      <p className="wireframe-annotation mb-6">{ucLabel} – {ucTitle}</p>

      {atividades.length === 0 ? (
        <Card><CardContent className="py-8 text-center text-muted-foreground">Nenhuma atividade pendente de avaliação.</CardContent></Card>
      ) : (
        <div className="space-y-4 max-w-2xl">
          {atividades.map((apo) => (
            <Card key={apo.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{apo.tipoAtividadeNome}</CardTitle>
                  <Badge variant="secondary">{apo.dataAtividade}</Badge>
                </div>
                <CardDescription>Aluno: {apo.alunoNome}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm">{apo.descricao}</p>
                <p className="text-xs text-muted-foreground">Pontuação: {apo.pontuacao}</p>

                {selectedId === apo.id ? (
                  <>
                    <Separator />
                    <div className="space-y-2">
                      <Label>Justificativa (obrigatória para reprovação)</Label>
                      <Textarea placeholder="Informe a justificativa..." value={justificativa} onChange={(e) => setJustificativa(e.target.value)} rows={3} />
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={() => handleDecision(apo.id, true)} className="gap-1"><CheckCircle size={16} /> Aprovar</Button>
                      <Button variant="destructive" onClick={() => handleDecision(apo.id, false)} className="gap-1"><XCircle size={16} /> Reprovar</Button>
                      <Button variant="outline" onClick={() => { setSelectedId(null); setJustificativa(""); }}>Cancelar</Button>
                    </div>
                  </>
                ) : (
                  <Button variant="outline" onClick={() => setSelectedId(apo.id)}>Avaliar</Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {role === "comissao" && (
        <p className="wireframe-annotation mt-4">O sistema controla as avaliações dos 3 membros. Após todas, encaminha ao coordenador.</p>
      )}
    </div>
  );
};

export default AvaliarApoPage;
