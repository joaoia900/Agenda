import React, { useState, useEffect } from 'react';
import {
  X,
  Database,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  RefreshCw,
  UploadCloud,
  Code,
  ExternalLink,
  Key,
  Globe,
  Trash2,
  Settings,
} from 'lucide-react';
import { SupabaseCredentials, Contact } from '../types';
import {
  SQL_SCHEMA_SCRIPT,
  getStoredCredentials,
  setStoredCredentials,
  testSupabaseConnection,
  uploadLocalContactsToSupabase,
} from '../lib/supabase';

interface SupabaseSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnectionSuccess: () => void;
  localContacts: Contact[];
  onRefreshFromSupabase: () => void;
}

export const SupabaseSettingsModal: React.FC<SupabaseSettingsModalProps> = ({
  isOpen,
  onClose,
  onConnectionSuccess,
  localContacts,
  onRefreshFromSupabase,
}) => {
  const [url, setUrl] = useState('');
  const [anonKey, setAnonKey] = useState('');
  const [testing, setTesting] = useState(false);
  const [status, setStatus] = useState<{
    type: 'idle' | 'success' | 'error';
    message: string;
    details?: string;
  }>({ type: 'idle', message: '' });

  const [copiedSql, setCopiedSql] = useState(false);
  const [migrating, setMigrating] = useState(false);
  const [migrateSuccess, setMigrateSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'config' | 'sql'>('config');

  useEffect(() => {
    if (isOpen) {
      const stored = getStoredCredentials();
      setUrl(stored.url);
      setAnonKey(stored.anonKey);
      setStatus({ type: 'idle', message: '' });
      setMigrateSuccess(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveAndTest = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!url.trim() || !anonKey.trim()) {
      setStatus({
        type: 'error',
        message: 'Por favor, informe a URL e a Chave Anônima do Supabase.',
      });
      return;
    }

    setTesting(true);
    setStatus({ type: 'idle', message: '' });

    const creds: SupabaseCredentials = {
      url: url.trim(),
      anonKey: anonKey.trim(),
    };

    const res = await testSupabaseConnection(creds);
    setTesting(false);

    if (res.success) {
      setStoredCredentials(creds);
      setStatus({
        type: 'success',
        message: res.message,
        details: res.details,
      });
      onConnectionSuccess();
    } else {
      setStatus({
        type: 'error',
        message: res.message,
        details: res.details,
      });
    }
  };

  const handleClearCredentials = () => {
    setStoredCredentials({ url: '', anonKey: '' });
    setUrl('');
    setAnonKey('');
    setStatus({
      type: 'idle',
      message: 'Credenciais removidas. Modo Armazenamento Local ativado.',
    });
    onConnectionSuccess();
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SQL_SCHEMA_SCRIPT);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  const handleMigrateLocalContacts = async () => {
    if (localContacts.length === 0) {
      setMigrateSuccess('Não há contatos locais para migrar.');
      return;
    }

    setMigrating(true);
    setMigrateSuccess(null);

    try {
      const res = await uploadLocalContactsToSupabase(localContacts);
      setMigrateSuccess(
        `Sucesso! ${res.count} contato(s) enviado(s) para a tabela do Supabase.`
      );
      onRefreshFromSupabase();
    } catch (err: any) {
      setMigrateSuccess(`Erro ao migrar contatos: ${err.message || String(err)}`);
    } finally {
      setMigrating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-900 text-white shadow-xs">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Configuração do Supabase
              </h2>
              <p className="text-xs text-slate-500">
                Conecte seu banco de dados PostgreSQL do Supabase para persistência remota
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

        {/* Tab Selection */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-2">
          <button
            onClick={() => setActiveTab('config')}
            className={`px-4 py-2.5 font-medium text-xs sm:text-sm border-b-2 flex items-center gap-2 transition ${
              activeTab === 'config'
                ? 'border-slate-900 text-slate-900 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Settings className="w-4 h-4" />
            Credenciais & Conexão
          </button>
          <button
            onClick={() => setActiveTab('sql')}
            className={`px-4 py-2.5 font-medium text-xs sm:text-sm border-b-2 flex items-center gap-2 transition ${
              activeTab === 'sql'
                ? 'border-slate-900 text-slate-900 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Code className="w-4 h-4" />
            Script SQL da Tabela
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {activeTab === 'config' ? (
            <form onSubmit={handleSaveAndTest} className="space-y-5">
              {/* Info Banner */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-slate-800">
                  <Globe className="w-4 h-4 text-blue-600" />
                  Onde encontrar suas credenciais do Supabase?
                </div>
                <p className="leading-relaxed">
                  Acesse seu painel no Supabase (&gt;{' '}
                  <span className="text-emerald-700 font-mono">Project Settings</span> &gt;{' '}
                  <span className="text-emerald-700 font-mono">API</span>) e copie a{' '}
                  <strong className="text-slate-900">Project URL</strong> e a chave{' '}
                  <strong className="text-slate-900">anon public key</strong>.
                </p>
                <a
                  href="https://supabase.com/dashboard"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium"
                >
                  Abrir Supabase Dashboard <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {/* URL Field */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-slate-400" />
                  Project URL (SUPABASE_URL)
                </label>
                <input
                  type="url"
                  placeholder="https://xyzprojectid.supabase.co"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent font-mono shadow-xs"
                />
              </div>

              {/* Key Field */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-slate-400" />
                  API Key Anon Public (SUPABASE_ANON_KEY)
                </label>
                <input
                  type="password"
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  value={anonKey}
                  onChange={(e) => setAnonKey(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent font-mono shadow-xs"
                />
              </div>

              {/* Status Banner */}
              {status.message && (
                <div
                  className={`p-4 rounded-xl border text-xs sm:text-sm ${
                    status.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : status.type === 'error'
                      ? 'bg-rose-50 border-rose-200 text-rose-800'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {status.type === 'success' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="font-semibold">{status.message}</p>
                      {status.details && (
                        <p className="mt-1 opacity-90 text-xs font-mono">{status.details}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={handleClearCredentials}
                  className="text-xs text-rose-600 hover:text-rose-700 hover:underline flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remover Chaves / Usar Modo Local
                </button>

                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={testing}
                    className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm shadow-xs transition disabled:opacity-50"
                  >
                    {testing ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Testando Conexão...
                      </>
                    ) : (
                      <>
                        <Database className="w-4 h-4" />
                        Salvar e Testar Conexão
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Migration Section */}
              {status.type === 'success' && (
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Sincronização de Contatos
                  </h3>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="text-xs text-slate-600">
                      <p className="font-semibold text-slate-900">
                        Migrar {localContacts.length} contato(s) locais para o Supabase
                      </p>
                      <p className="text-slate-500 mt-0.5">
                        Envie os registros cadastrados na memória local para o banco de dados.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleMigrateLocalContacts}
                      disabled={migrating}
                      className="whitespace-nowrap flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-xl text-xs font-medium transition shadow-xs"
                    >
                      {migrating ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <UploadCloud className="w-3.5 h-3.5" />
                      )}
                      Enviar para Supabase
                    </button>
                  </div>
                  {migrateSuccess && (
                    <p className="text-xs text-emerald-700 font-medium px-1">
                      {migrateSuccess}
                    </p>
                  )}
                </div>
              )}
            </form>
          ) : (
            /* SQL Script Tab */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Script SQL para Criação da Tabela <code className="text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200 font-mono">contacts</code>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Copie este código e execute-o na aba <span className="text-slate-800 font-medium">SQL Editor</span> no painel do Supabase.
                  </p>
                </div>
                <button
                  onClick={handleCopySql}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold shadow-xs transition"
                >
                  {copiedSql ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copiar SQL
                    </>
                  )}
                </button>
              </div>

              <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 font-mono text-xs text-emerald-400 overflow-x-auto max-h-72 leading-relaxed shadow-inner">
                <pre>{SQL_SCHEMA_SCRIPT}</pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
