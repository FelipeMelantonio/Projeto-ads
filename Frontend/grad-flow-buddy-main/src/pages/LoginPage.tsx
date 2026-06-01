import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth, UserRole } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LogIn } from "lucide-react";

const LoginPage = () => {
  const [selectedRole, setSelectedRole] = useState<UserRole | "">("");
  const [error, setError] = useState("");
  const { role, isLoading, login } = useAuth();
  const navigate = useNavigate();

  if (!isLoading && role) {
    navigate("/dashboard");
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) {
      setError("Selecione um perfil de acesso.");
      return;
    }
    await login(selectedRole as UserRole);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-lg bg-primary flex items-center justify-center mb-2">
            <LogIn className="text-primary-foreground" size={24} />
          </div>
          <CardTitle className="text-2xl font-bold font-heading">Sistema APO</CardTitle>
          <CardDescription>Gestão de Atividades Programadas Obrigatórias</CardDescription>
          <p className="wireframe-annotation">UC01 – Autenticar Usuário</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="role">Perfil de Acesso</Label>
              <Select value={selectedRole} onValueChange={(v) => { setSelectedRole(v as UserRole); setError(""); }}>
                <SelectTrigger><SelectValue placeholder="Selecione o perfil" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="aluno">Aluno (Mestrando)</SelectItem>
                  <SelectItem value="professor">Professor</SelectItem>
                  <SelectItem value="orientador">Orientador</SelectItem>
                  <SelectItem value="comissao">Comissão Julgadora</SelectItem>
                  <SelectItem value="coordenador">Coordenador</SelectItem>
                  <SelectItem value="secretaria">Secretaria</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full">Entrar com Keycloak</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginPage;
