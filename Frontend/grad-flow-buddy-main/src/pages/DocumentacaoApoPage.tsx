import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Archive, FileText } from "lucide-react";
import { toast } from "sonner";
import { api, Atividade } from "@/lib/api";

const DocumentacaoApoPage = () => {
  const [atividades, setAtividades] = useState<Atividade[]>([]);

  const load = () => {
    api.atividadesPendentes()
      .then((page) => setAtividades(page.content))
      .catch((error) => toast.error(error instanceof Error ? error.message : "Erro ao carregar atividades"));
  };

  useEffect(() => {
    load();
  }, []);

  const handleArquivar = async (id: number) => {
    try {
      await api.arquivarAtividade(id);
      toast.success("Documentação arquivada com sucesso!");
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao arquivar");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold font-heading mb-1">Documentação da APO</h1>
      <p className="wireframe-annotation mb-6">UC10 – Armazenar Documentação da APO</p>

      <Card>
        <CardHeader><CardTitle>Atividades Finalizadas</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Aluno</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Ação</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {atividades.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-medium">{a.alunoNome}</TableCell>
                  <TableCell>{a.tipoAtividadeNome}</TableCell>
                  <TableCell>{a.dataAtividade}</TableCell>
                  <TableCell>
                    {a.arquivadaPelaSecretaria || a.status === "ARQUIVADA" ? (
                      <Badge variant="secondary" className="gap-1"><Archive size={12} /> Arquivada</Badge>
                    ) : (
                      <Badge variant="outline" className="gap-1"><FileText size={12} /> Pendente</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {a.status !== "ARQUIVADA" && (
                      <Button size="sm" variant="outline" onClick={() => handleArquivar(a.id)}>Arquivar</Button>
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

export default DocumentacaoApoPage;
