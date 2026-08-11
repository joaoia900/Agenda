export type Category = 'Trabalho' | 'Família' | 'Amigos' | 'VIP' | 'Outro';

export interface Contact {
  id: string;
  first_name: string;
  last_name?: string;
  phone?: string;
  secondary_phone?: string;
  email?: string;
  secondary_email?: string;
  company?: string;
  job_title?: string;
  category: Category;
  avatar_url?: string;
  notes?: string;
  is_favorite: boolean;
  address?: string;
  birthday?: string;
  social_whatsapp?: string;
  social_linkedin?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SupabaseCredentials {
  url: string;
  anonKey: string;
}

export type ViewMode = 'grid' | 'table';

export type SortBy = 'name_asc' | 'name_desc' | 'recent' | 'company' | 'favorites';

export interface ContactFilter {
  search: string;
  category: Category | 'Todos' | 'Favoritos';
  sortBy: SortBy;
}
