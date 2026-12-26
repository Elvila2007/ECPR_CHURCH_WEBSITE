import { useState } from 'react';
import { Share2, Check, Link2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLanguage } from '../context/LanguageContext';

const ShareButtons = ({ title, compact = false }) => {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const url = encodeURIComponent(window.location.href);
  const text = encodeURIComponent(title || 'ECPR Rwanda');
  const links = [
    { name: 'WhatsApp', href: `https://wa.me/?text=${text}%20${url}`, bg: 'bg-[#25D366]' },
    { name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${url}`, bg: 'bg-[#1877F2]' },
    { name: 'X', href: `https://twitter.com/intent/tweet?text=${text}&url=${url}`, bg: 'bg-navy' },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success(t('linkCopied'));
      setTimeout(() => setCopied(false), 2000);
    } catch { console.warn('[ECPR] Clipboard copy unavailable'); }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {!compact && <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold text-mutedtext"><Share2 size={14} /> {t('share')}</span>}
      {links.map((l) => (
        <a key={l.name} href={l.href} target="_blank" rel="noreferrer" aria-label={l.name} className={`${l.bg} rounded-full px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-85`}>{l.name}</a>
      ))}
      <button onClick={copy} aria-label={t('copyLink')} className="inline-flex items-center gap-1 rounded-full border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy transition hover:border-gold">
        {copied ? <Check size={13} className="text-success" /> : <Link2 size={13} />} {t('copyLink')}
      </button>
    </div>
  );
};

export default ShareButtons;
