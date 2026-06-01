import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { api, Professor } from "@/lib/api";

const DefinirPapeisPage = () => {
  const [selectedProf, setSelectedProf] = useState("");
  const [papeis, setPapeis] = useState({ orientador: false, comissao: false, coordenador: false });
  const [professores, setProfessores] = useState<Professor[]>([]);

  useEffect(() => {
    api.professores()
      .then((page) => setProfessores(page.content))
      .catch((error) => toast.error(error instanceof Error ? error.message : "Erro ao carregar professores"));
  }, []);

  const togglePapel = (key: keyof typeof papeis) => {
    setPapeis((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const roles = ["PROFESSOR"];
    if (papeis.orientador) roles.push("ORIENTADOR");
    if (papeis.comissao) roles.push("COMISSAO");
    if (papeis.coordenador) roles.push("COORDENADOR");
    try {
      await api.atualizarRolesProfessor(Number(selectedProf), roles);
      toast.success("Papéis atualizados com sucesso.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao atualizar papéis");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold font-heading mb-1">Definir Papéis do Professor</h1>
      <p className="wireframe-annotation mb-6">UC05 – Definir Papéis do Professor</p>

      <Card className="max-w-lg">
        <CardHeader><CardTitle>Atribuir Papéis</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label>Professor</Label>
              <Select value={selectedProf} onValueChange={setSelectedProf}>
                <SelectTrigger><SelectValue placeholder="Selecione um professor" /></SelectTrigger>
                <SelectContent>
                  {professores.map((p) => <SelectItem key={p.id} value={String(p.id)}>{p.nome}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-3">
              <Label>Papéis</Label>
              <div className="space-y-2">
                {([["orientador", "Orientador"], ["comissao", "Membro da Comissão Julgadora"], ["coordenador", "Coordenador"]] as const).map(([key, label]) => (
                  <div key={key} className="flex items-center gap-2">
                    <Checkbox checked={papeis[key]} onCheckedChange={() => togglePapel(key)} id={key} />
                    <Label htmlFor={key} className="font-normal cursor-pointer">{label}</Label>
                  </div>
                ))}
              </div>
              <p className="wireframe-annotation">O professor pode acumular mais de um papel simultaneamente.</p>
            </div>
            <Button type="submit">Salvar Papéis</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default DefinirPapeisPage;
