import React from 'react';
import {
  Phone,
  Mail,
  Building2,
  MapPin,
  Star,
  MoreHorizontal,
  Edit2,
  Trash2,
  MessageSquare,
  Briefcase,
  ExternalLink,
} from 'lucide-react';
import { Contact, Category } from '../types';

interface ContactCardProps {
  contact: Contact;
  onView: (contact: Contact) => void;
  onEdit: (contact: Contact) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string, isFav: boolean) => void;
  viewMode: 'grid' | 'table';
}

const CATEGORY_COLORS: Record<Category, { bg: string; text: string; border: string }> = {
  Trabalho: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  Família: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  Amigos: { bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200' },
  VIP: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  Outro: { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-200' },
};

export const ContactCard: React.FC<ContactCardProps> = ({
  contact,
  onView,
  onEdit,
  onDelete,
  onToggleFavorite,
  viewMode,
}) => {
  const fullName = [contact.first_name, contact.last_name].filter(Boolean).join(' ');
  const initials = [contact.first_name?.[0], contact.last_name?.[0]]
    .filter(Boolean)
    .join('')
    .toUpperCase() || 'C';

  const catStyle = CATEGORY_COLORS[contact.category] || CATEGORY_COLORS.Outro;

  const whatsappCleaned = contact.social_whatsapp
    ? contact.social_whatsapp.replace(/\D/g, '')
    : contact.phone
    ? contact.phone.replace(/\D/g, '')
    : '';

  const whatsappUrl = whatsappCleaned
    ? `https://wa.me/${whatsappCleaned.length <= 11 ? '55' + whatsappCleaned : whatsappCleaned}`
    : null;

  if (viewMode === 'table') {
    return (
      <tr className="hover:bg-slate-50 transition-colors border-b border-slate-200 text-sm group">
        {/* Favorite & Name Column */}
        <td className="py-3.5 px-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => onToggleFavorite(contact.id, !contact.is_favorite)}
              className="text-slate-300 hover:text-amber-500 transition"
              title={contact.is_favorite ? 'Remover dos Favoritos' : 'Marcar como Favorito'}
            >
              <Star
                className={`w-4 h-4 ${
                  contact.is_favorite ? 'fill-amber-400 text-amber-500' : ''
                }`}
              />
            </button>

            <div
              onClick={() => onView(contact)}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              {contact.avatar_url ? (
                <img
                  src={contact.avatar_url}
                  alt={fullName}
                  className="w-9 h-9 rounded-full object-cover border border-slate-200 shadow-xs"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center">
                  {initials}
                </div>
              )}
              <div>
                <p className="font-semibold text-slate-900 group-hover:text-blue-600 transition">
                  {fullName}
                </p>
                {contact.job_title && (
                  <p className="text-xs text-slate-500">{contact.job_title}</p>
                )}
              </div>
            </div>
          </div>
        </td>

        {/* Category */}
        <td className="py-3.5 px-4 hidden sm:table-cell">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${catStyle.bg} ${catStyle.text} ${catStyle.border}`}
          >
            {contact.category}
          </span>
        </td>

        {/* Phone */}
        <td className="py-3.5 px-4 hidden md:table-cell text-slate-600 font-mono text-xs">
          {contact.phone ? (
            <a href={`tel:${contact.phone}`} className="hover:text-emerald-600 transition">
              {contact.phone}
            </a>
          ) : (
            <span className="text-slate-300">—</span>
          )}
        </td>

        {/* Email */}
        <td className="py-3.5 px-4 hidden lg:table-cell text-slate-600 text-xs">
          {contact.email ? (
            <a href={`mailto:${contact.email}`} className="hover:text-blue-600 transition truncate max-w-[180px] block">
              {contact.email}
            </a>
          ) : (
            <span className="text-slate-300">—</span>
          )}
        </td>

        {/* Company */}
        <td className="py-3.5 px-4 hidden xl:table-cell text-slate-500 text-xs">
          {contact.company || '—'}
        </td>

        {/* Actions */}
        <td className="py-3.5 px-4 text-right">
          <div className="flex items-center justify-end gap-1.5">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 border border-transparent hover:border-emerald-200 transition"
                title="Abrir WhatsApp"
              >
                <MessageSquare className="w-4 h-4" />
              </a>
            )}
            <button
              onClick={() => onEdit(contact)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition"
              title="Editar"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(contact.id)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
              title="Excluir"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </td>
      </tr>
    );
  }

  /* Grid View Card */
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-300 transition-all duration-200 shadow-xs hover:shadow-md flex flex-col justify-between group relative overflow-hidden">
      {/* Top Accent Line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-slate-900 opacity-80 group-hover:opacity-100 transition" />

      <div>
        {/* Header: Favorite, Avatar, Category */}
        <div className="flex items-start justify-between gap-3 mb-4 pt-1">
          <div className="flex items-center gap-3">
            <div className="relative">
              {contact.avatar_url ? (
                <img
                  src={contact.avatar_url}
                  alt={fullName}
                  className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shadow-xs"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 text-slate-800 font-bold text-base flex items-center justify-center shadow-xs">
                  {initials}
                </div>
              )}
            </div>

            <div>
              <h3
                onClick={() => onView(contact)}
                className="font-bold text-slate-900 text-base group-hover:text-blue-600 transition cursor-pointer line-clamp-1"
              >
                {fullName}
              </h3>
              {contact.company ? (
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate max-w-[140px]">{contact.company}</span>
                </p>
              ) : contact.job_title ? (
                <p className="text-xs text-slate-500 truncate">{contact.job_title}</p>
              ) : null}
            </div>
          </div>

          <button
            onClick={() => onToggleFavorite(contact.id, !contact.is_favorite)}
            className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-300 transition"
            title={contact.is_favorite ? 'Remover dos Favoritos' : 'Marcar como Favorito'}
          >
            <Star
              className={`w-4 h-4 ${
                contact.is_favorite ? 'fill-amber-400 text-amber-500' : ''
              }`}
            />
          </button>
        </div>

        {/* Category Pill */}
        <div className="mb-4">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${catStyle.bg} ${catStyle.text} ${catStyle.border}`}
          >
            {contact.category}
          </span>
        </div>

        {/* Contact Info Rows */}
        <div className="space-y-2 text-xs text-slate-600 mb-5">
          {contact.phone && (
            <div className="flex items-center gap-2.5">
              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <a
                href={`tel:${contact.phone}`}
                className="font-mono hover:text-emerald-600 transition"
              >
                {contact.phone}
              </a>
            </div>
          )}

          {contact.email && (
            <div className="flex items-center gap-2.5">
              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <a
                href={`mailto:${contact.email}`}
                className="hover:text-blue-600 transition truncate"
              >
                {contact.email}
              </a>
            </div>
          )}

          {contact.address && (
            <div className="flex items-center gap-2.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="text-slate-500 truncate">{contact.address}</span>
            </div>
          )}
        </div>
      </div>

      {/* Card Footer Actions */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 text-xs font-medium transition"
              title="Conversar no WhatsApp"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          )}
          <button
            onClick={() => onView(contact)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-medium transition"
          >
            Detalhes
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onEdit(contact)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition"
            title="Editar contato"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(contact.id)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
            title="Excluir contato"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
