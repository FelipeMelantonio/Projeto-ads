import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { api, Usuario } from "@/lib/api";

const CadastroProfessorPage = () => {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [usuarioId, setUsuarioId] = useState("");
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);

  useEffect(() => {
    api.usuarios()
      .then((page) => setUsuarios(page.content))
      .catch((error) => toast.error(error instanceof Error ? error.message : "Erro ao carregar usuários"));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.criarProfessor({
        usuarioId: Number(usuarioId),
        nome,
        email,
        rolesProfessor: ["PROFESSOR"],
        ativo: true,
      });
      toast.success(`Professor "${nome}" cadastrado com sucesso!`);
      setNome("");
      setEmail("");
      setUsuarioId("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao cadastrar professor");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold font-heading mb-1">Cadastrar Professor</h1>
      <p className="wireframe-annotation mb-6">UC04 – Cadastrar Professor</p>

      <Card className="max-w-lg">
        <CardHeader><CardTitle>Novo Professor</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input required placeholder="Nome completo" value={nome} onChange={(e) => setNome(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Usuário</Label>
              <select required className="w-full h-10 rounded-md border bg-background px-3 text-sm" value={usuarioId} onChange={(e) => setUsuarioId(e.target.value)}>
                <option value="">Selecione</option>
                {usuarios.map((u) => <option key={u.id} value={u.id}>{u.nome} - {u.email}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label>E-mail Institucional</Label>
              <Input required type="email" placeholder="professor@universidade.br" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <Button type="submit">Cadastrar Professor</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default CadastroProfessorPage;
