import React, { useState } from 'react';
import { X, Download, Upload, FileText, FileSpreadsheet, CheckCircle2, AlertCircle } from 'lucide-react';
import { Contact } from '../types';

interface ExportImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  contacts: Contact[];
  onImportContacts: (imported: Contact[]) => void;
}

export const ExportImportModal: React.FC<ExportImportModalProps> = ({
  isOpen,
  onClose,
  contacts,
  onImportContacts,
}) => {
  const [importStatus, setImportStatus] = useState<{
    type: 'idle' | 'success' | 'error';
    message: string;
  }>({ type: 'idle', message: '' });

  if (!isOpen) return null;

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(contacts, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `contatos_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleExportCSV = () => {
    const headers = ['first_name', 'last_name', 'category', 'phone', 'email', 'company', 'job_title', 'address', 'notes'];
    const rows = contacts.map(c => [
      `"${c.first_name || ''}"`,
      `"${c.last_name || ''}"`,
      `"${c.category || ''}"`,
      `"${c.phone || ''}"`,
      `"${c.email || ''}"`,
      `"${c.company || ''}"`,
      `"${c.job_title || ''}"`,
      `"${c.address || ''}"`,
      `"${(c.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `contatos_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);

        if (!Array.isArray(parsed)) {
          throw new Error('O arquivo JSON deve conter um array de contatos.');
        }

        const validContacts: Contact[] = parsed.map((item: any, idx: number) => ({
          id: item.id || `imp_${Date.now()}_${idx}`,
          first_name: item.first_name || item.name || 'Sem Nome',
          last_name: item.last_name || '',
          phone: item.phone || '',
          secondary_phone: item.secondary_phone || '',
          email: item.email || '',
          secondary_email: item.secondary_email || '',
          company: item.company || '',
          job_title: item.job_title || '',
          category: item.category || 'Outro',
          avatar_url: item.avatar_url || '',
          notes: item.notes || '',
          is_favorite: !!item.is_favorite,
          address: item.address || '',
          birthday: item.birthday || '',
          social_whatsapp: item.social_whatsapp || item.phone || '',
          social_linkedin: item.social_linkedin || '',
          created_at: item.created_at || new Date().toISOString(),
        }));

        onImportContacts(validContacts);
        setImportStatus({
          type: 'success',
          message: `${validContacts.length} contato(s) importado(s) com sucesso!`,
        });
      } catch (err: any) {
        setImportStatus({
          type: 'error',
          message: `Erro ao importar: ${err.message || 'Arquivo inválido.'}`,
        });
      }
    };

    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-900 text-white shadow-xs">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Exportar / Importar</h2>
              <p className="text-xs text-slate-500">
                Faça backup ou restaure seus contatos em formato JSON ou CSV
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6">
          {/* Export Options */}
          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
              Exportar Contatos ({contacts.length} no total)
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleExportJSON}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 hover:bg-slate-100/80 flex flex-col items-center justify-center text-center transition group shadow-xs"
              >
                <FileText className="w-6 h-6 text-blue-600 mb-2 group-hover:scale-105 transition-transform" />
                <span className="text-xs font-bold text-slate-900">Exportar JSON</span>
                <span className="text-[10px] text-slate-500">Backup Completo</span>
              </button>

              <button
                onClick={handleExportCSV}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 hover:bg-slate-100/80 flex flex-col items-center justify-center text-center transition group shadow-xs"
              >
                <FileSpreadsheet className="w-6 h-6 text-emerald-600 mb-2 group-hover:scale-105 transition-transform" />
                <span className="text-xs font-bold text-slate-900">Exportar CSV</span>
                <span className="text-[10px] text-slate-500">Para Excel / Planilhas</span>
              </button>
            </div>
          </div>

          {/* Import Section */}
          <div className="pt-4 border-t border-slate-200">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
              Importar Backup JSON
            </h3>
            <label className="border-2 border-dashed border-slate-300 hover:border-slate-900 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition bg-slate-50 hover:bg-slate-100/80 group">
              <Upload className="w-8 h-8 text-slate-700 mb-2 group-hover:scale-105 transition-transform" />
              <span className="text-xs font-semibold text-slate-800">
                Clique para selecionar o arquivo JSON
              </span>
              <span className="text-[10px] text-slate-500 mt-1">
                Apenas arquivos de backup .json gerados anteriormente
              </span>
              <input
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          {/* Status Message */}
          {importStatus.message && (
            <div
              className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                importStatus.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {importStatus.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              )}
              <span>{importStatus.message}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
