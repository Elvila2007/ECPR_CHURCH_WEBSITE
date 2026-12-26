import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Mail, Phone, Globe, MapPin, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import Hero from '../../components/Hero';
import SectionTitle from '../../components/SectionTitle';
import api from '../../services/api';
import { getErrorMessage } from '../../utils/format';
import { useLanguage } from '../../context/LanguageContext';
import { PAGE_IMAGES } from '../../utils/images';

const Contact = () => {
  const { t } = useLanguage();
  const [settings, setSettings] = useState(null);
  const [profile, setProfile] = useState(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  useEffect(() => {
    api.get('/settings').then(r => setSettings(r.data.item)).catch(() => {});
    api.get('/profile').then(r => setProfile(r.data.item)).catch(() => {});
  }, []);

  const onSubmit = async (data) => {
    try {
      await api.post('/contact', data);
      toast.success(t('Message sent successfully. We will get back to you soon.'));
      reset();
    } catch (err) {
      toast.error(getErrorMessage(err, t('Failed to send message')));
    }
  };

  const email = settings?.contactEmail || profile?.email || 'musabyi120@yahoo.fr';
  const phones = settings?.phoneNumbers?.length ? settings.phoneNumbers : (profile?.phoneNumbers?.length ? profile.phoneNumbers : ['0788755683', '0728755683']);
  const website = profile?.website || 'www.pccr.e-monsite.com';

  return (
    <div>
      <Hero title={t('Contact Us')} subtitle={t('We would love to hear from you. Reach out for inquiries, fellowship, or partnership.')} size="small" image={PAGE_IMAGES.contact} />
      <section className="section-pad bg-white/60">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          <div>
            <SectionTitle eyebrow={t('Get In Touch')} title={t('Contact Information')} align="left" />
            <p className="text-mutedtext">{t('Eglise Chretienne de Pentecote au Rwanda (ECPR ASBL) welcomes your messages, prayer needs, and inquiries.')}</p>
            <div className="mt-8 space-y-5">
              <div className="flex gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ivory text-burgundy"><Mail size={20} /></div>
                <div><p className="font-semibold text-navy">{t('Email')}</p><a href={`mailto:${email}`} className="text-mutedtext hover:text-burgundy">{email}</a></div>
              </div>
              <div className="flex gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ivory text-burgundy"><Phone size={20} /></div>
                <div><p className="font-semibold text-navy">{t('Telephone')}</p><p className="text-mutedtext">{phones.join(' / ')}</p></div>
              </div>
              <div className="flex gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ivory text-burgundy"><Globe size={20} /></div>
                <div><p className="font-semibold text-navy">{t('Website')}</p><p className="text-mutedtext">{website}</p></div>
              </div>
              <div className="flex gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ivory text-burgundy"><MapPin size={20} /></div>
                <div><p className="font-semibold text-navy">{t('Location')}</p><p className="text-mutedtext">{t('Rwanda')}</p></div>
              </div>
            </div>
          </div>

          <div className="card p-6 md:p-8 bg-white/95">
            <h3 className="font-serif text-2xl font-bold text-navy">{t('Send a Message')}</h3>
            <p className="mt-2 text-sm text-mutedtext">{t('Fill in the form below and our team will respond as soon as possible.')}</p>
            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <div>
                <label className="label">{t('Full Name *')}</label>
                <input className="input" {...register('fullName', { required: t('Full name is required'), minLength: { value: 2, message: t('Name is too short') } })} placeholder={t('Your full name')} />
                {errors.fullName && <p className="mt-1 text-xs text-danger">{errors.fullName.message}</p>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">{t('Email *')}</label>
                  <input type="email" className="input" {...register('email', { required: t('Email is required'), pattern: { value: /^\S+@\S+\.\S+$/, message: t('Invalid email address') } })} placeholder={t('you@example.com')} />
                  {errors.email && <p className="mt-1 text-xs text-danger">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="label">{t('Phone Number')}</label>
                  <input className="input" {...register('phone', { pattern: { value: /^[+0-9\s()-]{7,20}$/, message: t('Invalid phone number') } })} placeholder={t('e.g. 0788...')} />
                  {errors.phone && <p className="mt-1 text-xs text-danger">{errors.phone.message}</p>}
                </div>
              </div>
              <div>
                <label className="label">{t('Subject *')}</label>
                <input className="input" {...register('subject', { required: t('Subject is required'), minLength: { value: 2, message: t('Subject is too short') } })} placeholder={t('How can we help?')} />
                {errors.subject && <p className="mt-1 text-xs text-danger">{errors.subject.message}</p>}
              </div>
              <div>
                <label className="label">{t('Message *')}</label>
                <textarea rows="5" className="input" {...register('message', { required: t('Message is required'), minLength: { value: 10, message: t('Message should be at least 10 characters') }, maxLength: { value: 3000, message: t('Message is too long') } })} placeholder={t('Write your message here...')} />
                {errors.message && <p className="mt-1 text-xs text-danger">{errors.message.message}</p>}
              </div>
              <button type="submit" disabled={isSubmitting} className="btn-primary w-full sm:w-auto">
                <Send size={16} /> {isSubmitting ? t('Sending...') : t('Send Message')}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
