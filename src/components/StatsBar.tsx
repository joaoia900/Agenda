import React from 'react';
import {
  Search,
  Grid,
  List,
  Filter,
  ArrowUpDown,
  Star,
  Users,
  Briefcase,
  Heart,
  UserCheck,
  X,
} from 'lucide-react';
import { Category, SortBy, ViewMode } from '../types';

interface StatsBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: Category | 'Todos' | 'Favoritos';
  onCategorySelect: (cat: Category | 'Todos' | 'Favoritos') => void;
  sortBy: SortBy;
  onSortChange: (sort: SortBy) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  totalContacts: number;
  filteredCount: number;
  favoritesCount: number;
}

const CATEGORIES_LIST: (Category | 'Todos' | 'Favoritos')[] = [
  'Todos',
  'Favoritos',
  'Trabalho',
  'Família',
  'Amigos',
  'VIP',
  'Outro',
];

export const StatsBar: React.FC<StatsBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategorySelect,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  totalContacts,
  filteredCount,
  favoritesCount,
}) => {
  return (
    <div className="space-y-4 mb-6">
      {/* Top Controls: Search Bar & Action Group */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search Bar */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nome, e-mail, telefone, empresa ou notas..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-9 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent shadow-xs transition"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sort & View Mode Group */}
        <div className="flex items-center gap-2 self-end md:self-auto">
          {/* Sort Dropdown */}
          <div className="relative flex items-center bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 shadow-xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500 mr-2 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortBy)}
              className="bg-transparent text-slate-800 text-xs font-medium focus:outline-none cursor-pointer pr-2"
            >
              <option value="name_asc" className="bg-white text-slate-800">Nome (A - Z)</option>
              <option value="name_desc" className="bg-white text-slate-800">Nome (Z - A)</option>
              <option value="recent" className="bg-white text-slate-800">Mais Recentes</option>
              <option value="company" className="bg-white text-slate-800">Por Empresa</option>
              <option value="favorites" className="bg-white text-slate-800">Favoritos Primeiro</option>
            </select>
          </div>

          {/* View Mode Toggle */}
          <div className="bg-white border border-slate-200 rounded-xl p-1 flex items-center gap-1 shadow-xs">
            <button
              onClick={() => onViewModeChange('grid')}
              className={`p-1.5 rounded-lg transition ${
                viewMode === 'grid'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
              title="Visualização em Grade"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => onViewModeChange('table')}
              className={`p-1.5 rounded-lg transition ${
                viewMode === 'table'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
              title="Visualização em Lista"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Category Pills & Count Summary */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-b border-slate-200/80 py-3">
        {/* Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
          {CATEGORIES_LIST.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => onCategorySelect(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition border ${
                  isSelected
                    ? cat === 'Favoritos'
                      ? 'bg-amber-100 border-amber-300 text-amber-900 shadow-xs'
                      : 'bg-slate-900 border-slate-900 text-white shadow-xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {cat === 'Favoritos' ? (
                  <span className="flex items-center gap-1">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    Favoritos ({favoritesCount})
                  </span>
                ) : (
                  cat
                )}
              </button>
            );
          })}
        </div>

        {/* Count Counter */}
        <div className="text-xs text-slate-500 shrink-0 self-end sm:self-auto font-medium">
          Exibindo <span className="text-slate-900 font-bold">{filteredCount}</span> de{' '}
          <span className="text-slate-900 font-bold">{totalContacts}</span> contato(s)
        </div>
      </div>
    </div>
  );
};
