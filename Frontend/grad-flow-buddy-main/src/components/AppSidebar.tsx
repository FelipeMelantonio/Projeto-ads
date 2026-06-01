import { NavLink, useNavigate } from "react-router-dom";
import { useAuth, UserRole } from "@/contexts/AuthContext";
import {
  LayoutDashboard, UserPlus, Users, FileText, ClipboardCheck,
  Eye, BarChart3, LogOut, GraduationCap, BookOpen, Archive, Award, ShieldCheck
} from "lucide-react";

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  { label: "Dashboard", path: "/dashboard", icon: <LayoutDashboard size={18} />, roles: ["aluno", "professor", "orientador", "comissao", "coordenador", "secretaria"] },
  { label: "Cadastrar Usuário", path: "/cadastro-usuario", icon: <UserPlus size={18} />, roles: ["secretaria"] },
  { label: "Cadastrar Aluno", path: "/cadastro-aluno", icon: <GraduationCap size={18} />, roles: ["secretaria"] },
  { label: "Cadastrar Professor", path: "/cadastro-professor", icon: <Users size={18} />, roles: ["secretaria"] },
  { label: "Definir Papéis", path: "/definir-papeis", icon: <ShieldCheck size={18} />, roles: ["secretaria", "coordenador"] },
  { label: "Submeter APO", path: "/submeter-apo", icon: <FileText size={18} />, roles: ["aluno"] },
  { label: "Avaliar APO", path: "/avaliar-apo", icon: <ClipboardCheck size={18} />, roles: ["orientador", "comissao", "coordenador"] },
  { label: "Status Atividades", path: "/status-atividades", icon: <Eye size={18} />, roles: ["aluno"] },
  { label: "Documentação APO", path: "/documentacao-apo", icon: <Archive size={18} />, roles: ["secretaria"] },
  { label: "Pontuação APO", path: "/pontuacao-apo", icon: <Award size={18} />, roles: ["secretaria"] },
  { label: "Cumprimento APO", path: "/cumprimento-apo", icon: <BookOpen size={18} />, roles: ["secretaria"] },
  { label: "Relatórios", path: "/relatorios", icon: <BarChart3 size={18} />, roles: ["coordenador", "secretaria"] },
];

const roleLabels: Record<UserRole, string> = {
  aluno: "Aluno (Mestrando)",
  professor: "Professor",
  orientador: "Orientador",
  comissao: "Comissão Julgadora",
  coordenador: "Coordenador",
  secretaria: "Secretaria",
};

export const AppSidebar = () => {
  const { role, userName, logout } = useAuth();
  const navigate = useNavigate();

  if (!role) return null;

  const filteredItems = navItems.filter((item) => item.roles.includes(role));

  return (
    <aside className="w-64 min-h-screen bg-sidebar text-sidebar-foreground flex flex-col border-r border-sidebar-border">
      <div className="p-5 border-b border-sidebar-border">
        <h1 className="text-lg font-bold text-sidebar-primary-foreground tracking-tight">
          Sistema APO
        </h1>
        <p className="text-xs text-sidebar-foreground/60 mt-0.5">Pós-Graduação</p>
      </div>

      <div className="p-4 border-b border-sidebar-border">
        <p className="text-sm font-medium text-sidebar-accent-foreground">{userName}</p>
        <span className="text-xs px-2 py-0.5 rounded-full bg-sidebar-accent text-sidebar-primary mt-1 inline-block">
          {roleLabels[role]}
        </span>
      </div>

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {filteredItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                isActive
                  ? "bg-sidebar-accent text-sidebar-primary font-medium"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
              }`
            }
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-sidebar-border">
        <button
          onClick={() => { logout(); navigate("/"); }}
          className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm w-full text-sidebar-foreground hover:bg-sidebar-accent/50 transition-colors"
        >
          <LogOut size={18} />
          Sair
        </button>
      </div>
    </aside>
  );
};
