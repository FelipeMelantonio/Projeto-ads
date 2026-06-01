import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { api, Aluno, TipoAtividade } from "@/lib/api";

const SubmeterApoPage = () => {
  const [tipo, setTipo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [dataAtividade, setDataAtividade] = useState("");
  const [dataInicio, setDataInicio] = useState("");
  const [dataTermino, setDataTermino] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [aluno, setAluno] = useState<Aluno | null>(null);
  const [tipos, setTipos] = useState<TipoAtividade[]>([]);

  useEffect(() => {
    Promise.all([api.meAluno(), api.tiposAtividade()])
      .then(([meAluno, tiposPage]) => {
        setAluno(meAluno);
        setTipos(tiposPage.content.filter((item) => item.ativo));
      })
      .catch((error) => toast.error(error instanceof Error ? error.message : "Erro ao carregar dados da submissão"));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aluno) {
      toast.error("Aluno autenticado não encontrado.");
      return;
    }
    try {
      const atividade = await api.criarAtividade({
        alunoId: aluno.id,
        tipoAtividadeId: Number(tipo),
        descricao,
        dataAtividade,
        dataInicio: dataInicio || null,
        dataTermino: dataTermino || null,
      });
      if (file) {
        await api.anexarAtividade(atividade.id, file);
      }
      toast.success("APO submetida com sucesso! Encaminhada ao orientador.");
      setTipo("");
      setDescricao("");
      setDataAtividade("");
      setDataInicio("");
      setDataTermino("");
      setFile(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao submeter APO");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold font-heading mb-1">Submeter APO</h1>
      <p className="wireframe-annotation mb-6">UC06 – Submeter Atividade Programada Obrigatória</p>

      <Card className="max-w-2xl">
        <CardHeader><CardTitle>Nova Atividade</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Tipo de Atividade</Label>
              <Select value={tipo} onValueChange={setTipo}>
                <SelectTrigger><SelectValue placeholder="Selecione o tipo" /></SelectTrigger>
                <SelectContent>
                  {tipos.map((t) => <SelectItem key={t.id} value={String(t.id)}>{t.nome} ({t.pontuacao} pts)</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Descrição Detalhada</Label>
              <Textarea required placeholder="Descreva a atividade realizada..." rows={4} value={descricao} onChange={(e) => setDescricao(e.target.value)} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Data da Atividade</Label>
                <Input required type="date" value={dataAtividade} onChange={(e) => setDataAtividade(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Data de Início</Label>
                <Input type="date" value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Data de Término</Label>
                <Input type="date" value={dataTermino} onChange={(e) => setDataTermino(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Documentos Comprobatórios</Label>
              <label className="block border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-muted/50 transition-colors">
                <Upload className="mx-auto text-muted-foreground mb-2" size={24} />
                <p className="text-sm text-muted-foreground">{file ? file.name : "Clique para anexar um arquivo"}</p>
                <p className="text-xs text-muted-foreground mt-1">PDF, JPG, PNG (máx. 10MB)</p>
                <input className="hidden" type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              </label>
            </div>
            <Button type="submit" className="w-full sm:w-auto">Submeter Atividade</Button>
            <p className="wireframe-annotation">Após envio, a atividade será encaminhada automaticamente ao orientador.</p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default SubmeterApoPage;
