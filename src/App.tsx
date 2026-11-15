import React, { useState, useEffect, useMemo } from 'react';
import { FinanceProvider, useFinance } from './context/FinanceContext.tsx';
import { Header } from './components/common/Header.tsx';
import { Footer } from './components/common/Footer.tsx';
import { ProfileModal } from './components/common/ProfileModal.tsx';
import { CategoryModal } from './components/common/CategoryModal.tsx';
import { ConfirmModal } from './components/common/ConfirmModal.tsx';
import { MenuCompletoModal } from './components/common/MenuCompletoModal.tsx';
import { ReportModal } from './components/common/ReportModal.tsx';
import { OfflineBanner } from './components/common/OfflineBanner.tsx';
import { OfflineStatusModal } from './components/common/OfflineStatusModal.tsx';
import { BackupModal } from './components/common/BackupModal.tsx';
import { MobileBottomNav } from './components/common/MobileBottomNav.tsx';
import { ArrowLeft } from 'lucide-react';

// Modules
import { WelcomePortal } from './components/welcome/WelcomePortal.tsx';
import { DashboardModule } from './components/dashboard/DashboardModule.tsx';
import { IncomeModule } from './components/income/IncomeModule.tsx';
import { ExpenseModule } from './components/expense/ExpenseModule.tsx';
import { DebtsModule } from './components/debts/DebtsModule.tsx';
import { ReceivablesModule } from './components/receivables/ReceivablesModule.tsx';
import { CalendarModule } from './components/calendar/CalendarModule.tsx';

const AppContent: React.FC = () => {
  const { data, activeModule, setActiveModule, resetAllData } = useFinance();

  // Estado del módulo previo de bienvenida antes de ingresar al sitio app
  const [hasEnteredApp, setHasEnteredApp] = useState(false);

  // Modals state
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [menuCompletoOpen, setMenuCompletoOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);

  const getModuleTitle = () => {
    switch (activeModule) {
      case 'ingresos':
        return 'Módulo de Ingresos';
      case 'egresos':
        return 'Módulo de Egresos';
      case 'deudas':
        return 'Control de Deudas & Acreedores';
      case 'cobrar':
        return 'Cuentas por Cobrar & Clientes';
      case 'calendario':
        return 'Calendario';
      default:
        return 'Inicio (Dashboard General)';
    }
  };

  const renderActiveModule = () => {
    switch (activeModule) {
      case 'inicio':
        return (
          <DashboardModule
            onOpenProfile={() => setProfileModalOpen(true)}
            onOpenResetModal={() => setResetModalOpen(true)}
            onOpenMenuCompleto={() => setMenuCompletoOpen(true)}
            onOpenReport={() => setReportModalOpen(true)}
          />
        );
      case 'ingresos':
        return <IncomeModule onOpenCategories={() => setCategoryModalOpen(true)} />;
      case 'egresos':
        return <ExpenseModule onOpenCategories={() => setCategoryModalOpen(true)} />;
      case 'deudas':
        return <DebtsModule />;
      case 'cobrar':
        return <ReceivablesModule />;
      case 'calendario':
        return <CalendarModule />;
      default:
        return (
          <DashboardModule
            onOpenProfile={() => setProfileModalOpen(true)}
            onOpenResetModal={() => setResetModalOpen(true)}
            onOpenMenuCompleto={() => setMenuCompletoOpen(true)}
            onOpenReport={() => setReportModalOpen(true)}
          />
        );
    }
  };

  // Mostrar el nuevo módulo de bienvenida antes de ingresar al sitio app
  if (!hasEnteredApp) {
    return <WelcomePortal onEnterApp={() => setHasEnteredApp(true)} />;
  }

  return (
    <div className="neomorphic-fintech-theme min-h-screen bg-[#19202D] text-slate-100 flex flex-col selection:bg-[#00F0D1] selection:text-[#19202D] font-sans">
      {/* Header corporativo con logo */}
      <Header
        onOpenMenuCompleto={() => setMenuCompletoOpen(true)}
        onGoToInicio={() => setActiveModule('inicio')}
        onReturnToPortal={() => setHasEnteredApp(false)}
      />

      {/* Indicador visual cuando no hay conexión */}
      <OfflineBanner />

      {/* Main Content Layout */}
      <div className="flex-1 flex flex-col w-full">
        <main className="flex-1 p-2.5 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pb-28 sm:pb-32">
          {/* Submodule Header with Return to Inicio button (oculto en inicio, ingresos, egresos y control de deudas) */}
          {activeModule !== 'inicio' &&
            activeModule !== 'ingresos' &&
            activeModule !== 'egresos' &&
            activeModule !== 'deudas' && (
              <div className="mb-4 sm:mb-6 flex items-center justify-between gap-2 sm:gap-3 neo-surface rounded-3xl p-3 sm:p-4 sm:px-6">
                <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
                  <button
                    onClick={() => setActiveModule('inicio')}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl neo-circle text-white text-xs font-bold transition-all cursor-pointer active:scale-95 shrink-0"
                    title="Regresar a la pantalla de Inicio"
                  >
                    <ArrowLeft className="w-4 h-4 text-[#00F0D1]" />
                    <span className="hidden xs:inline">Volver a Inicio</span>
                    <span className="xs:hidden">Inicio</span>
                  </button>
                  <div className="h-5 w-px bg-slate-700/60 hidden sm:block" />
                  <span className="text-xs sm:text-base font-extrabold text-white tracking-tight truncate">
                    {getModuleTitle()}
                  </span>
                </div>
              </div>
            )}

          {renderActiveModule()}
        </main>
      </div>

      {/* Barra de Navegación Inferior Flotante */}
      <MobileBottomNav
        activeModule={activeModule}
        onChangeModule={setActiveModule}
        onOpenMenu={() => setMenuCompletoOpen(true)}
        pendingCount={data.expenses.filter((e) => e.status === 'pendiente').length}
      />

      {/* Shared Modals */}
      <ProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
      />

      <CategoryModal
        isOpen={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
      />

      <MenuCompletoModal
        isOpen={menuCompletoOpen}
        onClose={() => setMenuCompletoOpen(false)}
        onOpenProfile={() => setProfileModalOpen(true)}
        onOpenCategories={() => setCategoryModalOpen(true)}
        onOpenResetModal={() => setResetModalOpen(true)}
        onOpenReport={() => setReportModalOpen(true)}
      />

      <ReportModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
      />

      <ConfirmModal
        isOpen={resetModalOpen}
        title="¿Reiniciar y limpiar todo el sistema?"
        message="Esta acción restablecerá todos tus registros (ingresos, egresos, deudas y cuentas por cobrar) a cero. Esta acción es irreversible."
        confirmText="Sí, reiniciar todo"
        cancelText="Cancelar"
        isDestructive={true}
        onConfirm={resetAllData}
        onClose={() => setResetModalOpen(false)}
      />

      {/* Modal de Estado de Red & Almacenamiento Local */}
      <OfflineStatusModal />

      {/* Modal de Copia de Seguridad & Restauración */}
      <BackupModal />
    </div>
  );
};

export default function App() {
  return (
    <FinanceProvider>
      <AppContent />
    </FinanceProvider>
  );
}
