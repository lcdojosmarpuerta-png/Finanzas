import React, { useState } from 'react';
import { User, Users } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';

interface UserProfileBarProps {
  onOpenProfile: () => void;
}

export const UserProfileBar: React.FC<UserProfileBarProps> = ({ onOpenProfile }) => {
  const { data } = useFinance();

  const [lastLoginDate] = useState<string>(() => {
    const saved = localStorage.getItem('finanzas_last_login_date');
    if (saved) return saved;
    const current = new Date().toLocaleDateString('es-VE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    localStorage.setItem('finanzas_last_login_date', current);
    return current;
  });

  const activeUserName = data.profile.name || 'Josmar Puerta';

  return (
    <div className="flex items-center justify-between gap-3 bg-[#1A202B] border border-white/[0.06] rounded-2xl px-4 py-3">
      <div className="flex items-center gap-3 min-w-0">
        {/* Avatar minimalista con borde suave */}
        <button
          type="button"
          onClick={onOpenProfile}
          className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden bg-[#13171F] border border-white/10 flex items-center justify-center shrink-0 transition-transform duration-150 hover:scale-105 cursor-pointer"
          title="Ver o modificar foto y perfil de usuario"
        >
          {data.profile.avatarUrl ? (
            <img
              src={data.profile.avatarUrl}
              alt={data.profile.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <User className="w-5 h-5 text-teal-300" />
          )}
        </button>

        <div className="min-w-0 text-left">
          <div className="flex items-center gap-2">
            <h2 className="text-sm sm:text-base font-semibold text-slate-100 tracking-tight truncate">
              Hola, {activeUserName}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-slate-400">
            <span className="text-teal-300/90 font-medium">Administrador</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-slate-400 truncate">
              Acceso: {lastLoginDate}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenProfile}
        className="px-3 py-1.5 rounded-xl neo-circle flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white cursor-pointer shrink-0"
        title="Cambiar o gestionar perfil de usuario"
        aria-label="Cambiar de perfil"
      >
        <Users className="w-3.5 h-3.5 text-teal-300" />
        <span className="hidden xs:inline">Perfil</span>
      </button>
    </div>
  );
};
