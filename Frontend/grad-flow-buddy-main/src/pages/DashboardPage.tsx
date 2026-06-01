import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, ClipboardCheck, Users, BarChart3, GraduationCap, Award } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";

type DashboardCard = {
  title: string;
  value: string;
  icon: React.ReactNode;
  desc: string;
};

const DashboardPage = () => {
  const { role, userName } = useAuth();
  const [cards, setCards] = useState<DashboardCard[]>([]);

  useEffect(() => {
    const load = async () => {
      if (!role) return;

      if (role === "aluno") {
        const [atividadesPage, aluno] = await Promise.all([api.minhasAtividades(), api.meAluno()]);
        const pontuacao = await api.pontuacaoAluno(aluno.id);
        const atividades = atividadesPage.content;
        setCards([
          { title: "APOs Submetidas", value: String(atividades.length), icon: <FileText size={20} />, desc: "Total de atividades enviadas" },
          { title: "Aprovadas", value: String(atividades.filter((a) => a.status === "APROVADA" || a.status === "ARQUIVADA").length), icon: <ClipboardCheck size={20} />, desc: "Atividades aprovadas" },
          { title: "Pontuação", value: `${pontuacao.pontuacaoTotal}/${pontuacao.pontuacaoMinima}`, icon: <Award size={20} />, desc: "Pontos acumulados" },
          { title: "Em Avaliação", value: String(atividades.filter((a) => a.status.includes("AVALIACAO")).length), icon: <BarChart3 size={20} />, desc: "Aguardando parecer" },
        ]);
        return;
      }

      if (role === "orientador" || role === "comissao" || role === "coordenador") {
        const pendentes = await api.atividadesPendentes();
        const title = role === "coordenador" ? "Avaliação Final" : "Pendentes";
        setCards([
          { title, value: String(pendentes.content.length), icon: <ClipboardCheck size={20} />, desc: "Avaliações pendentes" },
          { title: "Atividades", value: String(pendentes.totalElements), icon: <FileText size={20} />, desc: "Itens retornados pela sua fila" },
        ]);
        return;
      }

      if (role === "secretaria") {
        const [alunos, professores, pendentes, pontuacao] = await Promise.all([
          api.alunos(),
          api.professores(),
          api.atividadesPendentes(),
          api.relatorioPontuacao(),
        ]);
        setCards([
          { title: "Alunos", value: String(alunos.totalElements), icon: <GraduationCap size={20} />, desc: "Cadastrados" },
          { title: "Professores", value: String(professores.totalElements), icon: <Users size={20} />, desc: "Vinculados ao programa" },
          { title: "APOs Finalizadas", value: String(pendentes.content.filter((a) => ["APROVADA", "REPROVADA"].includes(a.status)).length), icon: <FileText size={20} />, desc: "Para arquivamento" },
          { title: "Cumprimento", value: String(pontuacao.content.filter((a) => a.apoCumprida || a.pontuacaoTotal >= a.pontuacaoMinima).length), icon: <Award size={20} />, desc: "Alunos com 12 pts" },
        ]);
        return;
      }

      if (role === "professor") {
        const professor = await apiFetchProfessorSafe();
        setCards([
          { title: "Papéis Ativos", value: String(professor?.rolesProfessor.length ?? 0), icon: <Users size={20} />, desc: "Seus papéis no sistema" },
        ]);
      }
    };

    load().catch((error) => toast.error(error instanceof Error ? error.message : "Erro ao carregar dashboard"));
  }, [role]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold font-heading">Dashboard</h1>
        <p className="text-muted-foreground text-sm">Bem-vindo(a), {userName}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
              <div className="text-primary">{card.icon}</div>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{card.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{card.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

const apiFetchProfessorSafe = async () => {
  try {
    return await api.meProfessor();
  } catch {
    return null;
  }
};

export default DashboardPage;
