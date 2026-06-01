import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { AppLayout } from "@/components/AppLayout";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import CadastroUsuarioPage from "./pages/CadastroUsuarioPage";
import CadastroAlunoPage from "./pages/CadastroAlunoPage";
import CadastroProfessorPage from "./pages/CadastroProfessorPage";
import DefinirPapeisPage from "./pages/DefinirPapeisPage";
import SubmeterApoPage from "./pages/SubmeterApoPage";
import AvaliarApoPage from "./pages/AvaliarApoPage";
import StatusAtividadesPage from "./pages/StatusAtividadesPage";
import DocumentacaoApoPage from "./pages/DocumentacaoApoPage";
import PontuacaoApoPage from "./pages/PontuacaoApoPage";
import CumprimentoApoPage from "./pages/CumprimentoApoPage";
import RelatoriosPage from "./pages/RelatoriosPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { role, isLoading } = useAuth();
  if (isLoading) return <div className="min-h-screen grid place-items-center text-sm text-muted-foreground">Carregando...</div>;
  if (!role) return <Navigate to="/" replace />;
  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/cadastro-usuario" element={<CadastroUsuarioPage />} />
              <Route path="/cadastro-aluno" element={<CadastroAlunoPage />} />
              <Route path="/cadastro-professor" element={<CadastroProfessorPage />} />
              <Route path="/definir-papeis" element={<DefinirPapeisPage />} />
              <Route path="/submeter-apo" element={<SubmeterApoPage />} />
              <Route path="/avaliar-apo" element={<AvaliarApoPage />} />
              <Route path="/status-atividades" element={<StatusAtividadesPage />} />
              <Route path="/documentacao-apo" element={<DocumentacaoApoPage />} />
              <Route path="/pontuacao-apo" element={<PontuacaoApoPage />} />
              <Route path="/cumprimento-apo" element={<CumprimentoApoPage />} />
              <Route path="/relatorios" element={<RelatoriosPage />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
