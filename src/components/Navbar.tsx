import React from 'react';
import { UserPlus, Database, Settings, ShieldCheck, HardDrive, Download, Upload } from 'lucide-react';

interface NavbarProps {
  isConnectedToSupabase: boolean;
  onOpenSupabaseModal: () => void;
  onOpenNewContactModal: () => void;
  onOpenExportImportModal: () => void;
  totalContacts: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  isConnectedToSupabase,
  onOpenSupabaseModal,
  onOpenNewContactModal,
  onOpenExportImportModal,
  totalContacts,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 text-slate-800 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-sm">
              <UserPlus className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-slate-900">
                  Cadastro de Contatos
                </h1>
                <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full border border-slate-200 font-medium">
                  v2.0
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Gestão simplificada com integração Supabase
              </p>
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Supabase Status Pill */}
            <button
              onClick={onOpenSupabaseModal}
              id="supabase-status-btn"
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 border shadow-xs ${
                isConnectedToSupabase
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100/80'
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200/80'
              }`}
              title="Configurações e Conexão Supabase"
            >
              {isConnectedToSupabase ? (
                <>
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <Database className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="hidden md:inline">Supabase Conectado</span>
                  <span className="md:hidden">Supabase</span>
                </>
              ) : (
                <>
                  <HardDrive className="w-3.5 h-3.5 text-slate-500" />
                  <span className="hidden md:inline">Armazenamento Local</span>
                  <span className="md:hidden">Local</span>
                  <Settings className="w-3 h-3 text-slate-400 ml-0.5" />
                </>
              )}
            </button>

            {/* Export / Import Button */}
            <button
              onClick={onOpenExportImportModal}
              id="export-import-btn"
              className="p-2 sm:px-3 sm:py-2 rounded-lg bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition border border-slate-200 text-xs flex items-center gap-1.5 shadow-xs font-medium"
              title="Exportar / Importar Contatos"
            >
              <Download className="w-4 h-4 text-slate-500" />
              <span className="hidden lg:inline text-xs">Exportar/Importar</span>
            </button>

            {/* New Contact CTA */}
            <button
              onClick={onOpenNewContactModal}
              id="btn-add-new-contact"
              className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 rounded-lg font-semibold text-xs sm:text-sm shadow-sm transition-all transform active:scale-95"
            >
              <UserPlus className="w-4 h-4" />
              <span>Novo Contato</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
