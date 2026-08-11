import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Contact, Category, SortBy, ViewMode } from './types';
import { INITIAL_CONTACTS } from './data/initialContacts';
import {
  getSupabaseClient,
  fetchContactsFromSupabase,
  saveContactToSupabase,
  deleteContactFromSupabase,
  toggleFavoriteInSupabase,
  getStoredCredentials,
} from './lib/supabase';
import { Navbar } from './components/Navbar';
import { StatsBar } from './components/StatsBar';
import { ContactCard } from './components/ContactCard';
import { SupabaseSettingsModal } from './components/SupabaseSettingsModal';
import { ContactFormModal } from './components/ContactFormModal';
import { ContactDetailsModal } from './components/ContactDetailsModal';
import { ExportImportModal } from './components/ExportImportModal';
import {
  UserPlus,
  Users,
  SearchX,
  Database,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sparkles,
  Heart,
  Briefcase,
  Star,
} from 'lucide-react';

export default function App() {
  const [contacts, setContacts] = useState<Contact[]>(() => {
    const saved = localStorage.getItem('local_contacts');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing local contacts:', e);
      }
    }
    return INITIAL_CONTACTS;
  });

  const [isConnectedToSupabase, setIsConnectedToSupabase] = useState(false);
  const [loading, setLoading] = useState(false);

  // Filters & State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'Todos' | 'Favoritos'>('Todos');
  const [sortBy, setSortBy] = useState<SortBy>('name_asc');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  // Modals state
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [viewingContact, setViewingContact] = useState<Contact | null>(null);
  const [isExportImportModalOpen, setIsExportImportModalOpen] = useState(false);

  // Toast alert
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // Save local state backup
  useEffect(() => {
    localStorage.setItem('local_contacts', JSON.stringify(contacts));
  }, [contacts]);

  // Load from Supabase on mount or credential update
  const loadSupabaseData = useCallback(async () => {
    const client = getSupabaseClient();
    if (!client) {
      setIsConnectedToSupabase(false);
      return;
    }

    setLoading(true);
    try {
      const data = await fetchContactsFromSupabase();
      if (data !== null) {
        setContacts(data);
        setIsConnectedToSupabase(true);
      } else {
        setIsConnectedToSupabase(false);
      }
    } catch (err) {
      console.error('Erro ao carregar do Supabase:', err);
      setIsConnectedToSupabase(false);
      showToast('Falha ao sincronizar com o Supabase. Exibindo contatos locais.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    const creds = getStoredCredentials();
    if (creds.url && creds.anonKey) {
      loadSupabaseData();
    }
  }, [loadSupabaseData]);

  // Contact Actions
  const handleSaveContact = async (contactData: Omit<Contact, 'id'> & { id?: string }) => {
    if (isConnectedToSupabase) {
      setLoading(true);
      try {
        const saved = await saveContactToSupabase(contactData);
        setContacts((prev) => {
          const index = prev.findIndex((c) => c.id === saved.id);
          if (index >= 0) {
            const next = [...prev];
            next[index] = saved;
            return next;
          }
          return [saved, ...prev];
        });
        showToast('Contato salvo com sucesso no Supabase!');
      } catch (err: any) {
        console.error('Erro ao salvar no Supabase:', err);
        showToast(`Erro ao salvar no Supabase: ${err.message || String(err)}`, 'error');
      } finally {
        setLoading(false);
      }
    } else {
      // Local fallback
      if (contactData.id) {
        setContacts((prev) =>
          prev.map((c) =>
            c.id === contactData.id
              ? ({ ...c, ...contactData, updated_at: new Date().toISOString() } as Contact)
              : c
          )
        );
        showToast('Contato atualizado com sucesso!');
      } else {
        const newContact: Contact = {
          ...contactData,
          id: 'c_' + Date.now(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as Contact;
        setContacts((prev) => [newContact, ...prev]);
        showToast('Contato cadastrado com sucesso!');
      }
    }
  };

  const handleDeleteContact = async (id: string) => {
    if (!window.confirm('Tem certeza de que deseja excluir este contato?')) return;

    if (isConnectedToSupabase) {
      setLoading(true);
      try {
        await deleteContactFromSupabase(id);
        setContacts((prev) => prev.filter((c) => c.id !== id));
        showToast('Contato removido do Supabase com sucesso!');
      } catch (err: any) {
        console.error('Erro ao excluir no Supabase:', err);
        showToast(`Erro ao excluir: ${err.message || String(err)}`, 'error');
      } finally {
        setLoading(false);
      }
    } else {
      setContacts((prev) => prev.filter((c) => c.id !== id));
      showToast('Contato removido.');
    }
  };

  const handleToggleFavorite = async (id: string, isFav: boolean) => {
    // Optimistic UI update
    setContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, is_favorite: isFav } : c))
    );

    if (isConnectedToSupabase) {
      try {
        await toggleFavoriteInSupabase(id, isFav);
        showToast(isFav ? 'Adicionado aos Favoritos!' : 'Removido dos Favoritos');
      } catch (err) {
        console.error('Erro ao atualizar favorito no Supabase:', err);
      }
    } else {
      showToast(isFav ? 'Adicionado aos Favoritos!' : 'Removido dos Favoritos');
    }
  };

  const handleImportContacts = (imported: Contact[]) => {
    setContacts((prev) => [...imported, ...prev]);
    showToast(`${imported.length} contatos importados com sucesso!`);
  };

  // Filter & Sort Pipeline
  const filteredAndSortedContacts = useMemo(() => {
    let result = [...contacts];

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (c) =>
          c.first_name.toLowerCase().includes(q) ||
          (c.last_name && c.last_name.toLowerCase().includes(q)) ||
          (c.email && c.email.toLowerCase().includes(q)) ||
          (c.phone && c.phone.includes(q)) ||
          (c.company && c.company.toLowerCase().includes(q)) ||
          (c.notes && c.notes.toLowerCase().includes(q))
      );
    }

    // Category filter
    if (selectedCategory === 'Favoritos') {
      result = result.filter((c) => c.is_favorite);
    } else if (selectedCategory !== 'Todos') {
      result = result.filter((c) => c.category === selectedCategory);
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'name_asc') {
        return a.first_name.localeCompare(b.first_name);
      }
      if (sortBy === 'name_desc') {
        return b.first_name.localeCompare(a.first_name);
      }
      if (sortBy === 'recent') {
        const dateA = new Date(a.created_at || 0).getTime();
        const dateB = new Date(b.created_at || 0).getTime();
        return dateB - dateA;
      }
      if (sortBy === 'company') {
        return (a.company || 'ZZZ').localeCompare(b.company || 'ZZZ');
      }
      if (sortBy === 'favorites') {
        if (a.is_favorite === b.is_favorite) {
          return a.first_name.localeCompare(b.first_name);
        }
        return a.is_favorite ? -1 : 1;
      }
      return 0;
    });

    return result;
  }, [contacts, searchQuery, selectedCategory, sortBy]);

  const favoritesCount = useMemo(
    () => contacts.filter((c) => c.is_favorite).length,
    [contacts]
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce-short">
          <div
            className={`px-4 py-3 rounded-xl shadow-xl border flex items-center gap-2.5 text-xs sm:text-sm font-semibold ${
              toast.type === 'error'
                ? 'bg-rose-900 border-rose-800 text-white'
                : 'bg-slate-900 border-slate-800 text-white'
            }`}
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Top Navbar */}
      <Navbar
        isConnectedToSupabase={isConnectedToSupabase}
        onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
        onOpenNewContactModal={() => {
          setEditingContact(null);
          setIsFormModalOpen(true);
        }}
        onOpenExportImportModal={() => setIsExportImportModalOpen(true)}
        totalContacts={contacts.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Connection Notice Bar if not using Supabase */}
        {!isConnectedToSupabase && (
          <div className="mb-6 bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-800 shrink-0">
                <Database className="w-5 h-5" />
              </div>
              <div className="text-xs sm:text-sm">
                <p className="font-bold text-slate-900">
                  Modo de Armazenamento Local ativo
                </p>
                <p className="text-slate-500">
                  Conecte seu projeto do <strong className="text-slate-800">Supabase</strong> para salvar seus contatos no banco de dados em nuvem.
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsSupabaseModalOpen(true)}
              id="btn-connect-supabase-banner"
              className="whitespace-nowrap px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition shadow-xs flex items-center gap-1.5 shrink-0"
            >
              <Database className="w-4 h-4" /> Configurar Supabase
            </button>
          </div>
        )}

        {/* Stats & Search Toolbar */}
        <StatsBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategorySelect={setSelectedCategory}
          sortBy={sortBy}
          onSortChange={setSortBy}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          totalContacts={contacts.length}
          filteredCount={filteredAndSortedContacts.length}
          favoritesCount={favoritesCount}
        />

        {/* Contacts Display Section */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500 space-y-3">
            <RefreshCw className="w-8 h-8 animate-spin text-slate-700" />
            <p className="text-sm font-medium">Carregando contatos...</p>
          </div>
        ) : filteredAndSortedContacts.length > 0 ? (
          viewMode === 'grid' ? (
            /* Grid View */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredAndSortedContacts.map((contact) => (
                <ContactCard
                  key={contact.id}
                  contact={contact}
                  onView={(c) => setViewingContact(c)}
                  onEdit={(c) => {
                    setEditingContact(c);
                    setIsFormModalOpen(true);
                  }}
                  onDelete={handleDeleteContact}
                  onToggleFavorite={handleToggleFavorite}
                  viewMode="grid"
                />
              ))}
            </div>
          ) : (
            /* Table / List View */
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold text-xs uppercase tracking-wider">
                      <th className="py-3.5 px-4">Nome & Contato</th>
                      <th className="py-3.5 px-4 hidden sm:table-cell">Categoria</th>
                      <th className="py-3.5 px-4 hidden md:table-cell">Telefone</th>
                      <th className="py-3.5 px-4 hidden lg:table-cell">E-mail</th>
                      <th className="py-3.5 px-4 hidden xl:table-cell">Empresa</th>
                      <th className="py-3.5 px-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAndSortedContacts.map((contact) => (
                      <ContactCard
                        key={contact.id}
                        contact={contact}
                        onView={(c) => setViewingContact(c)}
                        onEdit={(c) => {
                          setEditingContact(c);
                          setIsFormModalOpen(true);
                        }}
                        onDelete={handleDeleteContact}
                        onToggleFavorite={handleToggleFavorite}
                        viewMode="table"
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )
        ) : (
          /* Empty Search / Category State */
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center max-w-md mx-auto my-10 shadow-xs">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto mb-4 text-slate-500">
              <SearchX className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Nenhum contato encontrado
            </h3>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              {searchQuery
                ? `Não encontramos resultados para "${searchQuery}". Tente alterar os termos da busca.`
                : 'Não há contatos cadastrados nesta categoria.'}
            </p>
            <div className="flex items-center justify-center gap-3">
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                >
                  Limpar busca
                </button>
              )}
              <button
                onClick={() => {
                  setEditingContact(null);
                  setIsFormModalOpen(true);
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs transition flex items-center gap-1.5"
              >
                <UserPlus className="w-4 h-4" /> Cadastrar Contato
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>
            Cadastro de Contatos &copy; {new Date().getFullYear()} — Integrado ao Supabase
          </p>
          <div className="flex items-center gap-4 text-slate-500">
            <button
              onClick={() => setIsSupabaseModalOpen(true)}
              className="hover:text-slate-900 transition font-medium"
            >
              Configurar Supabase
            </button>
            <span>•</span>
            <button
              onClick={() => setIsExportImportModalOpen(true)}
              className="hover:text-slate-900 transition font-medium"
            >
              Exportar / Importar
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <SupabaseSettingsModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        onConnectionSuccess={loadSupabaseData}
        localContacts={contacts}
        onRefreshFromSupabase={loadSupabaseData}
      />

      <ContactFormModal
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingContact(null);
        }}
        onSave={handleSaveContact}
        initialData={editingContact}
      />

      <ContactDetailsModal
        isOpen={!!viewingContact}
        contact={viewingContact}
        onClose={() => setViewingContact(null)}
        onEdit={(c) => {
          setEditingContact(c);
          setIsFormModalOpen(true);
        }}
        onDelete={handleDeleteContact}
        onToggleFavorite={handleToggleFavorite}
      />

      <ExportImportModal
        isOpen={isExportImportModalOpen}
        onClose={() => setIsExportImportModalOpen(false)}
        contacts={contacts}
        onImportContacts={handleImportContacts}
      />
    </div>
  );
}
