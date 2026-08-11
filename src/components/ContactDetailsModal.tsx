import React, { useState } from 'react';
import {
  X,
  Phone,
  Mail,
  Building2,
  MapPin,
  Calendar,
  MessageSquare,
  Linkedin,
  Star,
  Edit2,
  Trash2,
  Copy,
  Check,
  User,
  Share2,
} from 'lucide-react';
import { Contact, Category } from '../types';

interface ContactDetailsModalProps {
  contact: Contact | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (contact: Contact) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string, isFav: boolean) => void;
}

const CATEGORY_COLORS: Record<Category, { bg: string; text: string; border: string }> = {
  Trabalho: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  Família: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  Amigos: { bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200' },
  VIP: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  Outro: { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-200' },
};

export const ContactDetailsModal: React.FC<ContactDetailsModalProps> = ({
  contact,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onToggleFavorite,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !contact) return null;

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

  const handleCopyInfo = () => {
    const text = `📇 ${fullName}\n📞 Tel: ${contact.phone || 'N/A'}\n✉️ Email: ${
      contact.email || 'N/A'
    }\n🏢 Empresa: ${contact.company || 'N/A'}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden my-8">
        {/* Top Cover Banner */}
        <div className="h-28 bg-slate-900 relative p-4 flex justify-between items-start">
          <div className="flex gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold border ${catStyle.bg} ${catStyle.text} ${catStyle.border} shadow-xs`}
            >
              {contact.category}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleFavorite(contact.id, !contact.is_favorite)}
              className="p-2 rounded-xl bg-white/10 backdrop-blur-md text-white hover:bg-white/20 transition"
              title={contact.is_favorite ? 'Remover dos Favoritos' : 'Marcar como Favorito'}
            >
              <Star
                className={`w-4 h-4 ${
                  contact.is_favorite ? 'fill-amber-400 text-amber-400' : ''
                }`}
              />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 backdrop-blur-md text-white hover:bg-white/20 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Profile Card Body */}
        <div className="px-6 pb-6 pt-0 relative">
          {/* Avatar floating */}
          <div className="-mt-12 mb-4 flex justify-between items-end">
            {contact.avatar_url ? (
              <img
                src={contact.avatar_url}
                alt={fullName}
                className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-lg"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-24 h-24 rounded-2xl bg-slate-100 border-4 border-white text-slate-800 font-bold text-2xl flex items-center justify-center shadow-lg">
                {initials}
              </div>
            )}

            <button
              onClick={handleCopyInfo}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium border border-slate-200 shadow-xs flex items-center gap-1.5 transition"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" /> Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" /> Copiar Ficha
                </>
              )}
            </button>
          </div>

          {/* Name & Job */}
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900">{fullName}</h2>
            {contact.job_title && (
              <p className="text-sm font-medium text-slate-600 mt-0.5">
                {contact.job_title}
              </p>
            )}
            {contact.company && (
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                {contact.company}
              </p>
            )}
          </div>

          {/* Quick Action Bar */}
          <div className="grid grid-cols-3 gap-2 mb-6">
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="flex flex-col items-center justify-center py-2.5 px-2 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 hover:bg-emerald-100 transition text-center"
              >
                <MessageSquare className="w-5 h-5 mb-1 text-emerald-600" />
                <span className="text-xs font-semibold">WhatsApp</span>
              </a>
            ) : (
              <button
                disabled
                className="flex flex-col items-center justify-center py-2.5 px-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-400 cursor-not-allowed text-center"
              >
                <MessageSquare className="w-5 h-5 mb-1" />
                <span className="text-xs">WhatsApp</span>
              </button>
            )}

            {contact.phone ? (
              <a
                href={`tel:${contact.phone}`}
                className="flex flex-col items-center justify-center py-2.5 px-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 hover:bg-slate-100 transition text-center"
              >
                <Phone className="w-5 h-5 mb-1 text-slate-700" />
                <span className="text-xs font-semibold">Ligar</span>
              </a>
            ) : (
              <button
                disabled
                className="flex flex-col items-center justify-center py-2.5 px-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-400 cursor-not-allowed text-center"
              >
                <Phone className="w-5 h-5 mb-1" />
                <span className="text-xs">Ligar</span>
              </button>
            )}

            {contact.email ? (
              <a
                href={`mailto:${contact.email}`}
                className="flex flex-col items-center justify-center py-2.5 px-2 bg-blue-50 border border-blue-200 rounded-xl text-blue-800 hover:bg-blue-100 transition text-center"
              >
                <Mail className="w-5 h-5 mb-1 text-blue-600" />
                <span className="text-xs font-semibold">E-mail</span>
              </a>
            ) : (
              <button
                disabled
                className="flex flex-col items-center justify-center py-2.5 px-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-400 cursor-not-allowed text-center"
              >
                <Mail className="w-5 h-5 mb-1" />
                <span className="text-xs">E-mail</span>
              </button>
            )}
          </div>

          {/* Details List */}
          <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs sm:text-sm">
            {contact.phone && (
              <div className="flex items-center justify-between py-1 border-b border-slate-200/80">
                <span className="text-slate-500 flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-400" />
                  Telefone Principal
                </span>
                <span className="font-mono text-slate-900 font-medium">
                  {contact.phone}
                </span>
              </div>
            )}

            {contact.secondary_phone && (
              <div className="flex items-center justify-between py-1 border-b border-slate-200/80">
                <span className="text-slate-500 flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-400" />
                  Telefone Secundário
                </span>
                <span className="font-mono text-slate-900 font-medium">
                  {contact.secondary_phone}
                </span>
              </div>
            )}

            {contact.email && (
              <div className="flex items-center justify-between py-1 border-b border-slate-200/80">
                <span className="text-slate-500 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-400" />
                  E-mail Principal
                </span>
                <span className="text-slate-900 font-medium">{contact.email}</span>
              </div>
            )}

            {contact.secondary_email && (
              <div className="flex items-center justify-between py-1 border-b border-slate-200/80">
                <span className="text-slate-500 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-400" />
                  E-mail Secundário
                </span>
                <span className="text-slate-900 font-medium">
                  {contact.secondary_email}
                </span>
              </div>
            )}

            {contact.address && (
              <div className="flex items-center justify-between py-1 border-b border-slate-200/80">
                <span className="text-slate-500 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  Endereço
                </span>
                <span className="text-slate-900 font-medium text-right max-w-[200px] truncate">
                  {contact.address}
                </span>
              </div>
            )}

            {contact.birthday && (
              <div className="flex items-center justify-between py-1 border-b border-slate-200/80">
                <span className="text-slate-500 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  Aniversário
                </span>
                <span className="text-slate-900 font-medium">
                  {contact.birthday}
                </span>
              </div>
            )}

            {contact.social_linkedin && (
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-500 flex items-center gap-2">
                  <Linkedin className="w-4 h-4 text-blue-600" />
                  LinkedIn
                </span>
                <a
                  href={
                    contact.social_linkedin.startsWith('http')
                      ? contact.social_linkedin
                      : `https://${contact.social_linkedin}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 hover:underline font-medium truncate max-w-[200px]"
                >
                  {contact.social_linkedin}
                </a>
              </div>
            )}
          </div>

          {/* Notes Section */}
          {contact.notes && (
            <div className="mt-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Observações
              </h4>
              <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
                {contact.notes}
              </p>
            </div>
          )}

          {/* Modal Bottom Actions */}
          <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between">
            <button
              onClick={() => {
                onDelete(contact.id);
                onClose();
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
            >
              <Trash2 className="w-4 h-4" /> Excluir Contato
            </button>

            <button
              onClick={() => {
                onClose();
                onEdit(contact);
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs transition"
            >
              <Edit2 className="w-4 h-4" /> Editar Contato
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
