import { useState } from 'react';
import { Mail, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const NewsletterSubscribe = ({ variant = 'section' }) => {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error(t('Please enter a valid email address.'));
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/newsletter/subscribe', { email: email.trim() });
      toast.success(t('Thank you for subscribing!'));
      setEmail('');
    } catch {
      toast.error(t('Failed to subscribe. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (variant === 'footer') {
    return (
      <div className="mt-5">
        <p className="text-sm font-semibold text-white">{t('Subscribe to Our Newsletter')}</p>
        <form onSubmit={onSubmit} className="mt-2 flex gap-2">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t('Email address')}
            aria-label={t('Email address')}
            required
            className="min-w-0 flex-1 rounded-md border border-white/20 bg-white/10 px-3 py-2 text-sm text-white placeholder-gray-300 focus:border-gold focus:outline-none"
          />
          <button type="submit" disabled={submitting} aria-label={t('Subscribe')} className="btn-primary px-3 py-2 text-sm">
            <Send size={16} />
          </button>
        </form>
      </div>
    );
  }

  return (
    <section className="section-pad bg-white/60">
      <div className="container-page">
        <div className="card card-hover mx-auto max-w-3xl border-t-4 border-t-gold p-8 md:p-10">
          <div className="flex items-center gap-3 text-burgundy">
            <Mail size={24} />
            <p className="text-sm font-bold uppercase tracking-widest">{t('Stay connected with ECPR')}</p>
          </div>
          <h2 className="mt-3 font-serif text-3xl font-bold text-navy">{t('Subscribe to Our Newsletter')}</h2>
          <p className="mt-3 text-mutedtext">{t('Stay updated with ECPR news, events, and community updates.')}</p>
          <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('you@example.com')}
              aria-label={t('Email address')}
              required
              className="input flex-1"
            />
            <button type="submit" disabled={submitting} className="btn-primary px-6">
              {submitting ? t('Subscribing...') : t('Subscribe')}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default NewsletterSubscribe;
