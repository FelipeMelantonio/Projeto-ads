import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Clock } from "lucide-react";
import { api, Pendencia } from "@/lib/api";
import { toast } from "sonner";

const diasAtePrazo = (prazo?: string) => {
  if (!prazo) return 0;
  const diff = Date.now() - new Date(prazo).getTime();
  return Math.max(0, Math.floor(diff / 86400000));
};

const RelatoriosPage = () => {
  const [pendencias, setPendencias] = useState<Pendencia[]>([]);
  const [atrasos, setAtrasos] = useState<Pendencia[]>([]);

  useEffect(() => {
    Promise.all([api.relatorioPendencias(), api.relatorioAtrasos()])
      .then(([pendenciasPage, atrasosPage]) => {
        setPendencias(pendenciasPage.content);
        setAtrasos(atrasosPage.content);
      })
      .catch((error) => toast.error(error instanceof Error ? error.message : "Erro ao carregar relatórios"));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold font-heading mb-1">Relatórios de Pendências</h1>
      <p className="wireframe-annotation mb-6">UC14 – Gerar Relatórios de Pendências</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-warning">{pendencias.length}</p>
            <p className="text-sm text-muted-foreground mt-1">Avaliações Pendentes</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-destructive">{atrasos.length}</p>
            <p className="text-sm text-muted-foreground mt-1">Etapas Atrasadas</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-info">{pendencias.filter((p) => p.status.includes("AVALIACAO")).length}</p>
            <p className="text-sm text-muted-foreground mt-1">Atividades em Análise</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Detalhamento de Pendências</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Aluno</TableHead>
                <TableHead>Atividade</TableHead>
                <TableHead>Etapa Atual</TableHead>
                <TableHead>Dias Pendente</TableHead>
                <TableHead>Urgência</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pendencias.map((p) => {
                const dias = diasAtePrazo(p.prazo);
                return (
                  <TableRow key={p.atividadeId}>
                    <TableCell className="font-medium">{p.alunoNome}</TableCell>
                    <TableCell>#{p.atividadeId}</TableCell>
                    <TableCell>{p.status}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1"><Clock size={12} /> {dias} dias</span>
                    </TableCell>
                    <TableCell>
                      {dias > 20 ? (
                        <Badge variant="destructive" className="gap-1"><AlertTriangle size={12} /> Atrasado</Badge>
                      ) : dias > 10 ? (
                        <Badge className="gap-1 bg-warning text-warning-foreground">Atenção</Badge>
                      ) : (
                        <Badge variant="secondary">Normal</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default RelatoriosPage;
