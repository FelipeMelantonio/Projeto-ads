import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Bell } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { api, Notificacao } from "@/lib/api";
import { toast } from "sonner";

const formatDateTime = (value: string) => {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
};

export const NotificationsDropdown = () => {
  const { role } = useAuth();
  const [notifications, setNotifications] = useState<Notificacao[]>([]);

  const load = () => {
    api.notificacoes()
      .then((page) => setNotifications(page.content))
      .catch((error) => toast.error(error instanceof Error ? error.message : "Erro ao carregar notificações"));
  };

  useEffect(() => {
    if (role) load();
  }, [role]);

  if (!role) return null;

  const unreadCount = notifications.filter((n) => !n.lida).length;

  const markAllRead = async () => {
    try {
      await Promise.all(notifications.filter((n) => !n.lida).map((n) => api.marcarNotificacaoLida(n.id)));
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao marcar notificações");
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between p-3 border-b">
          <p className="text-sm font-semibold">Notificações</p>
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="text-xs text-primary hover:underline">
              Marcar todas como lidas
            </button>
          )}
        </div>
        <div className="max-h-72 overflow-y-auto">
          {notifications.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground text-center">Nenhuma notificação.</p>
          ) : (
            notifications.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => api.marcarNotificacaoLida(n.id).then(load)}
                className={`block w-full text-left px-3 py-2.5 border-b last:border-0 ${!n.lida ? "bg-accent/30" : ""}`}
              >
                <p className="text-sm">{n.mensagem}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{formatDateTime(n.dataCriacao)}</p>
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};
