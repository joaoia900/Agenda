import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Contact, SupabaseCredentials } from '../types';

let supabaseClientInstance: SupabaseClient | null = null;
let currentCredentials: SupabaseCredentials | null = null;

export const SQL_SCHEMA_SCRIPT = `-- =========================================================================
-- SCRIPT DE CRIAÇÃO DA TABELA E CONFIGURAÇÃO DE PRIVACIDADE (RLS) NO SUPABASE
-- Execute este script no "SQL Editor" do seu painel Supabase
-- =========================================================================

-- 1. Criar a tabela de contatos
CREATE TABLE IF NOT EXISTS public.contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
  first_name TEXT NOT NULL,
  last_name TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  secondary_phone TEXT DEFAULT '',
  email TEXT DEFAULT '',
  secondary_email TEXT DEFAULT '',
  company TEXT DEFAULT '',
  job_title TEXT DEFAULT '',
  category TEXT DEFAULT 'Outro',
  avatar_url TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  is_favorite BOOLEAN DEFAULT false,
  address TEXT DEFAULT '',
  birthday TEXT DEFAULT '',
  social_whatsapp TEXT DEFAULT '',
  social_linkedin TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Ativar Segurança em Nível de Linha (Row Level Security - RLS)
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;

-- 3. OPÇÃO A: Acesso Público Total (Ideal para uso simplificado sem login)
-- Permite leitura, inserção, atualização e exclusão usando a chave pública (anon key)
CREATE POLICY "Acesso público total aos contatos" ON public.contacts
  FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- 4. OPÇÃO B: Privacidade por Usuário Autenticado (Caso utilize Supabase Auth)
-- Descomente as linhas abaixo se desejar que cada usuário veja apenas seus próprios contatos:
/*
DROP POLICY IF EXISTS "Acesso público total aos contatos" ON public.contacts;

CREATE POLICY "Usuários podem ver apenas seus próprios contatos" ON public.contacts
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem criar seus próprios contatos" ON public.contacts
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar apenas seus próprios contatos" ON public.contacts
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem deletar apenas seus próprios contatos" ON public.contacts
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);
*/
`;

export function getStoredCredentials(): SupabaseCredentials {
  const metaEnv = (import.meta as any).env || {};
  const envUrl = metaEnv.VITE_SUPABASE_URL || '';
  const envKey = metaEnv.VITE_SUPABASE_ANON_KEY || '';

  const localUrl = localStorage.getItem('supabase_url') || '';
  const localKey = localStorage.getItem('supabase_anon_key') || '';

  return {
    url: localUrl || envUrl,
    anonKey: localKey || envKey,
  };
}

export function setStoredCredentials(credentials: SupabaseCredentials): void {
  if (credentials.url) {
    localStorage.setItem('supabase_url', credentials.url.trim());
  } else {
    localStorage.removeItem('supabase_url');
  }

  if (credentials.anonKey) {
    localStorage.setItem('supabase_anon_key', credentials.anonKey.trim());
  } else {
    localStorage.removeItem('supabase_anon_key');
  }

  // Reset instance
  supabaseClientInstance = null;
  currentCredentials = null;
}

export function getSupabaseClient(): SupabaseClient | null {
  const creds = getStoredCredentials();

  if (!creds.url || !creds.anonKey) {
    return null;
  }

  if (
    !supabaseClientInstance ||
    currentCredentials?.url !== creds.url ||
    currentCredentials?.anonKey !== creds.anonKey
  ) {
    try {
      supabaseClientInstance = createClient(creds.url, creds.anonKey, {
        auth: { persistSession: false },
      });
      currentCredentials = creds;
    } catch (err) {
      console.error('Erro ao inicializar cliente Supabase:', err);
      return null;
    }
  }

  return supabaseClientInstance;
}

export async function testSupabaseConnection(
  credentials?: SupabaseCredentials
): Promise<{ success: boolean; message: string; details?: string }> {
  try {
    const creds = credentials || getStoredCredentials();
    if (!creds.url || !creds.anonKey) {
      return {
        success: false,
        message: 'URL ou Chave Anônima do Supabase ausentes.',
      };
    }

    const tempClient = createClient(creds.url, creds.anonKey, {
      auth: { persistSession: false },
    });

    const { data, error } = await tempClient
      .from('contacts')
      .select('count', { count: 'exact', head: true });

    if (error) {
      if (error.code === '42P01') {
        return {
          success: false,
          message:
            'Conectado ao Supabase! Porém a tabela "contacts" ainda não existe.',
          details: 'Execute o script SQL fornecido no Editor SQL do Supabase.',
        };
      }
      return {
        success: false,
        message: `Erro na conexão: ${error.message}`,
        details: error.details || error.hint || '',
      };
    }

    return {
      success: true,
      message: 'Conexão com o Supabase estabelecida com sucesso!',
      details: `Tabela 'contacts' encontrada. Total registros: ${data ?? 0}`,
    };
  } catch (err: any) {
    return {
      success: false,
      message: 'Falha ao tentar conectar ao Supabase.',
      details: err?.message || String(err),
    };
  }
}

// Data operation API functions

export async function fetchContactsFromSupabase(): Promise<Contact[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const { data, error } = await client
      .from('contacts')
      .select('*')
      .order('first_name', { ascending: true });

    if (error) {
      console.error('Erro ao buscar contatos do Supabase:', error);
      throw error;
    }

    return (data || []).map((row: any) => ({
      id: row.id,
      first_name: row.first_name || '',
      last_name: row.last_name || '',
      phone: row.phone || '',
      secondary_phone: row.secondary_phone || '',
      email: row.email || '',
      secondary_email: row.secondary_email || '',
      company: row.company || '',
      job_title: row.job_title || '',
      category: row.category || 'Outro',
      avatar_url: row.avatar_url || '',
      notes: row.notes || '',
      is_favorite: !!row.is_favorite,
      address: row.address || '',
      birthday: row.birthday || '',
      social_whatsapp: row.social_whatsapp || '',
      social_linkedin: row.social_linkedin || '',
      created_at: row.created_at,
      updated_at: row.updated_at,
    }));
  } catch (err) {
    console.error('Falha em fetchContactsFromSupabase:', err);
    throw err;
  }
}

export async function saveContactToSupabase(contact: Omit<Contact, 'id'> & { id?: string }): Promise<Contact> {
  const client = getSupabaseClient();
  if (!client) throw new Error('Cliente Supabase não configurado');

  const payload = {
    first_name: contact.first_name,
    last_name: contact.last_name || '',
    phone: contact.phone || '',
    secondary_phone: contact.secondary_phone || '',
    email: contact.email || '',
    secondary_email: contact.secondary_email || '',
    company: contact.company || '',
    job_title: contact.job_title || '',
    category: contact.category || 'Outro',
    avatar_url: contact.avatar_url || '',
    notes: contact.notes || '',
    is_favorite: !!contact.is_favorite,
    address: contact.address || '',
    birthday: contact.birthday || '',
    social_whatsapp: contact.social_whatsapp || '',
    social_linkedin: contact.social_linkedin || '',
    updated_at: new Date().toISOString(),
  };

  if (contact.id && !contact.id.startsWith('c')) {
    // Existing Supabase record (UUID)
    const { data, error } = await client
      .from('contacts')
      .update(payload)
      .eq('id', contact.id)
      .select()
      .single();

    if (error) throw error;
    return data as Contact;
  } else {
    // Insert new
    const { data, error } = await client
      .from('contacts')
      .insert({
        ...payload,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    return data as Contact;
  }
}

export async function deleteContactFromSupabase(id: string): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) throw new Error('Cliente Supabase não configurado');

  const { error } = await client.from('contacts').delete().eq('id', id);
  if (error) throw error;
  return true;
}

export async function toggleFavoriteInSupabase(id: string, is_favorite: boolean): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) throw new Error('Cliente Supabase não configurado');

  const { error } = await client
    .from('contacts')
    .update({ is_favorite, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) throw error;
  return true;
}

export async function uploadLocalContactsToSupabase(contacts: Contact[]): Promise<{ count: number }> {
  const client = getSupabaseClient();
  if (!client) throw new Error('Cliente Supabase não configurado');

  const rows = contacts.map((c) => ({
    first_name: c.first_name,
    last_name: c.last_name || '',
    phone: c.phone || '',
    secondary_phone: c.secondary_phone || '',
    email: c.email || '',
    secondary_email: c.secondary_email || '',
    company: c.company || '',
    job_title: c.job_title || '',
    category: c.category || 'Outro',
    avatar_url: c.avatar_url || '',
    notes: c.notes || '',
    is_favorite: !!c.is_favorite,
    address: c.address || '',
    birthday: c.birthday || '',
    social_whatsapp: c.social_whatsapp || '',
    social_linkedin: c.social_linkedin || '',
    created_at: c.created_at || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }));

  const { data, error } = await client.from('contacts').insert(rows).select();

  if (error) throw error;
  return { count: data?.length || 0 };
}
