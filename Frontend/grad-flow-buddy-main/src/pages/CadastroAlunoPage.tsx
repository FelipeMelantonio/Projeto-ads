import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { api, Professor, Usuario } from "@/lib/api";

const CadastroAlunoPage = () => {
  const [nome, setNome] = useState("");
  const [usuarioId, setUsuarioId] = useState("");
  const [dataIngresso, setDataIngresso] = useState("");
  const [dataDefesa, setDataDefesa] = useState("");
  const [orientadorId, setOrientadorId] = useState("");
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [professores, setProfessores] = useState<Professor[]>([]);

  useEffect(() => {
    Promise.all([api.usuarios(), api.professores()])
      .then(([usuariosPage, professoresPage]) => {
        setUsuarios(usuariosPage.content);
        setProfessores(professoresPage.content);
      })
      .catch((error) => toast.error(error instanceof Error ? error.message : "Erro ao carregar dados"));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.criarAluno({
        usuarioId: Number(usuarioId),
        nome,
        dataIngresso,
        dataPrevistaDefesa: dataDefesa || null,
        orientadorId: orientadorId ? Number(orientadorId) : null,
      });
      toast.success(`Aluno "${nome}" cadastrado com sucesso!`);
      setNome("");
      setUsuarioId("");
      setDataIngresso("");
      setDataDefesa("");
      setOrientadorId("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao cadastrar aluno");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold font-heading mb-1">Cadastrar Aluno</h1>
      <p className="wireframe-annotation mb-6">UC03 – Cadastrar Aluno</p>

      <Card className="max-w-lg">
        <CardHeader><CardTitle>Novo Aluno</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input required placeholder="Nome completo do aluno" value={nome} onChange={(e) => setNome(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Usuário</Label>
              <select required className="w-full h-10 rounded-md border bg-background px-3 text-sm" value={usuarioId} onChange={(e) => setUsuarioId(e.target.value)}>
                <option value="">Selecione</option>
                {usuarios.map((u) => <option key={u.id} value={u.id}>{u.nome} - {u.email}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Data de Ingresso no Programa</Label>
              <Input required type="date" value={dataIngresso} onChange={(e) => setDataIngresso(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Data Prevista de Defesa</Label>
              <Input type="date" value={dataDefesa} onChange={(e) => setDataDefesa(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Orientador</Label>
              <select className="w-full h-10 rounded-md border bg-background px-3 text-sm" value={orientadorId} onChange={(e) => setOrientadorId(e.target.value)}>
                <option value="">Selecione</option>
                {professores.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </select>
            </div>
            <Button type="submit">Cadastrar Aluno</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default CadastroAlunoPage;
