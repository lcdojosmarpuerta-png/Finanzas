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
import { UserProfileBar } from './components/common/UserProfileBar.tsx';
import { QuickAddFAB } from './components/common/QuickAddFAB.tsx';
import { ArrowLeft } from 'lucide-react';

// Modules
import { WelcomePortal } from './components/welcome/WelcomePortal.tsx';
import { IncomeModule } from './components/income/IncomeModule.tsx';
import { ExpenseModule } from './components/expense/ExpenseModule.tsx';
import { DebtsModule } from './components/debts/DebtsModule.tsx';
import { ReceivablesModule } from './components/receivables/ReceivablesModule.tsx';
import { CalendarModule } from './components/calendar/CalendarModule.tsx';

const AppContent: React.FC = () => {
  const {
    data,
    activeModule,
    setActiveModule,
    resetAllData,
    sortOrder,
    toggleSortOrder,
  } = useFinance();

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
        return 'Módulo de Ingresos';
    }
  };

  const renderActiveModule = () => {
    switch (activeModule) {
      case 'ingresos':
        return (
          <IncomeModule
            onOpenCategories={() => setCategoryModalOpen(true)}
            onOpenProfile={() => setProfileModalOpen(true)}
          />
        );
      case 'egresos':
        return (
          <ExpenseModule
            onOpenCategories={() => setCategoryModalOpen(true)}
            onOpenProfile={() => setProfileModalOpen(true)}
          />
        );
      case 'deudas':
        return <DebtsModule onOpenProfile={() => setProfileModalOpen(true)} />;
      case 'cobrar':
        return <ReceivablesModule />;
      case 'calendario':
        return <CalendarModule />;
      default:
        return (
          <IncomeModule
            onOpenCategories={() => setCategoryModalOpen(true)}
            onOpenProfile={() => setProfileModalOpen(true)}
          />
        );
    }
  };

  // Mostrar el nuevo módulo de bienvenida antes de ingresar al sitio app
  if (!hasEnteredApp) {
    return <WelcomePortal onEnterApp={() => setHasEnteredApp(true)} />;
  }

  const activeDebtsCount = data.debts.filter((d) => d.status === 'activa').length;

  return (
    <div className="min-h-screen bg-[#F8F6F2] text-[#1A241E] flex flex-col selection:bg-[#143A2A] selection:text-white font-sans">
      {/* Header corporativo navideño */}
      <Header
        onOpenMenuCompleto={() => setMenuCompletoOpen(true)}
        onGoToInicio={() => setActiveModule('ingresos')}
        onReturnToPortal={() => setHasEnteredApp(false)}
        onOpenProfileModal={() => setProfileModalOpen(true)}
      />

      {/* Indicador visual cuando no hay conexión */}
      <OfflineBanner />

      {/* Main Content Layout */}
      <div className="flex-1 flex flex-col w-full">
        <main className="flex-1 p-3.5 sm:p-6 max-w-5xl w-full mx-auto pb-28 sm:pb-32 space-y-5">
          {/* Pestaña de usuario unificada en todos los módulos */}
          <UserProfileBar />

          {/* Submodule Header moderno (oculto en ingresos, egresos y control de deudas) */}
          {activeModule !== 'ingresos' &&
            activeModule !== 'egresos' &&
            activeModule !== 'deudas' && (
              <div className="flex items-center justify-between gap-3 neo-surface rounded-2xl px-4 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    onClick={() => setActiveModule('ingresos')}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#143A2A] hover:bg-[#0E291D] text-white text-xs font-semibold transition-all cursor-pointer shrink-0 active:scale-95"
                    title="Regresar a Ingresos"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Volver</span>
                  </button>
                  <div className="h-4 w-px bg-[#143A2A]/15 hidden sm:block" />
                  <span className="font-display text-sm sm:text-base font-bold text-[#1A241E] tracking-tight truncate">
                    {getModuleTitle()}
                  </span>
                </div>
              </div>
            )}

          {renderActiveModule()}
        </main>
      </div>

      {/* Botón flotante persistente para agregar Ingresos y Egresos */}
      <QuickAddFAB />

      {/* Barra de Navegación Inferior Flotante (Ordenar centrado + Deudas como opción) */}
      <MobileBottomNav
        activeModule={activeModule}
        onChangeModule={setActiveModule}
        activeDebtsCount={activeDebtsCount}
        sortOrder={sortOrder}
        onToggleSortOrder={toggleSortOrder}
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
