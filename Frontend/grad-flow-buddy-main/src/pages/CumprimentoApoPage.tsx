import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { CheckCircle } from "lucide-react";
import { api, PontuacaoAluno } from "@/lib/api";

const CumprimentoApoPage = () => {
  const [alunos, setAlunos] = useState<PontuacaoAluno[]>([]);

  const load = () => {
    api.relatorioPontuacao()
      .then((page) => setAlunos(page.content.filter((a) => a.pontuacaoTotal >= a.pontuacaoMinima)))
      .catch((error) => toast.error(error instanceof Error ? error.message : "Erro ao carregar alunos"));
  };

  useEffect(() => {
    load();
  }, []);

  const handleRegistrar = async (aluno: PontuacaoAluno) => {
    try {
      await api.registrarCumprimento(aluno.alunoId);
      toast.success(`Cumprimento das APO registrado para ${aluno.alunoNome}.`);
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao registrar cumprimento");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold font-heading mb-1">Cumprimento das APO</h1>
      <p className="wireframe-annotation mb-6">UC12 – Registrar Cumprimento das APO</p>

      <Card>
        <CardHeader><CardTitle>Alunos com 12 pontos atingidos</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Aluno</TableHead>
                <TableHead>Pontuação</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Ação</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {alunos.map((a) => (
                <TableRow key={a.alunoId}>
                  <TableCell className="font-medium">{a.alunoNome}</TableCell>
                  <TableCell>{a.pontuacaoTotal}/{a.pontuacaoMinima}</TableCell>
                  <TableCell>
                    {a.apoCumprida ? (
                      <Badge className="gap-1 bg-success text-success-foreground"><CheckCircle size={12} /> Concluído</Badge>
                    ) : (
                      <Badge variant="outline">Pendente de registro</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {!a.apoCumprida && (
                      <Button size="sm" onClick={() => handleRegistrar(a)}>Registrar Cumprimento</Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default CumprimentoApoPage;
