import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { api, PontuacaoAluno } from "@/lib/api";
import { toast } from "sonner";

const PontuacaoApoPage = () => {
  const [alunos, setAlunos] = useState<PontuacaoAluno[]>([]);

  useEffect(() => {
    api.relatorioPontuacao()
      .then((page) => setAlunos(page.content))
      .catch((error) => toast.error(error instanceof Error ? error.message : "Erro ao carregar pontuação"));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold font-heading mb-1">Pontuação das APO</h1>
      <p className="wireframe-annotation mb-6">UC11 – Controlar Pontuação das APO</p>

      <Card>
        <CardHeader><CardTitle>Pontuação por Aluno</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Aluno</TableHead>
                <TableHead>Pontuação</TableHead>
                <TableHead className="w-48">Progresso</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {alunos.map((a) => (
                <TableRow key={a.alunoId}>
                  <TableCell className="font-medium">{a.alunoNome}</TableCell>
                  <TableCell>{a.pontuacaoTotal}/{a.pontuacaoMinima}</TableCell>
                  <TableCell>
                    <Progress value={(a.pontuacaoTotal / a.pontuacaoMinima) * 100} className="h-2" />
                  </TableCell>
                  <TableCell>
                    {a.apoCumprida ? (
                      <span className="status-approved">Completo</span>
                    ) : (
                      <span className="status-pending">Em andamento</span>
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

export default PontuacaoApoPage;
