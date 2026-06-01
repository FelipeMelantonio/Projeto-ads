import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { api } from "@/lib/api";

const roleMap: Record<string, string> = {
  aluno: "ROLE_ALUNO",
  professor: "ROLE_PROFESSOR",
  orientador: "ROLE_ORIENTADOR",
  comissao: "ROLE_COMISSAO",
  coordenador: "ROLE_COORDENADOR",
  secretaria: "ROLE_SECRETARIA",
};

const CadastroUsuarioPage = () => {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [papel, setPapel] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.criarUsuario({ nome, email, ativo: true, roles: [roleMap[papel]] });
      toast.success(`Usuário "${nome}" cadastrado com sucesso!`);
      setNome("");
      setEmail("");
      setPapel("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao cadastrar usuário");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold font-heading mb-1">Cadastrar Usuário</h1>
      <p className="wireframe-annotation mb-6">UC02 – Cadastrar Usuário</p>

      <Card className="max-w-lg">
        <CardHeader><CardTitle>Novo Usuário</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Nome Completo</Label>
              <Input required placeholder="Nome do usuário" value={nome} onChange={(e) => setNome(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>E-mail</Label>
              <Input required type="email" placeholder="email@exemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Papel</Label>
              <Select value={papel} onValueChange={setPapel}>
                <SelectTrigger><SelectValue placeholder="Selecione o papel" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="aluno">Aluno</SelectItem>
                  <SelectItem value="professor">Professor</SelectItem>
                  <SelectItem value="orientador">Orientador</SelectItem>
                  <SelectItem value="comissao">Comissão Julgadora</SelectItem>
                  <SelectItem value="coordenador">Coordenador</SelectItem>
                  <SelectItem value="secretaria">Secretaria</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit">Cadastrar</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default CadastroUsuarioPage;
