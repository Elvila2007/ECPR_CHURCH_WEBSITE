import { useForm } from 'react-hook-form';
import { HeartHandshake, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import Hero from '../../components/Hero';
import SectionTitle from '../../components/SectionTitle';
import api from '../../services/api';
import { getErrorMessage } from '../../utils/format';
import { useLanguage } from '../../context/LanguageContext';
import { PAGE_IMAGES } from '../../utils/images';

const PrayerRequest = () => {
  const { t } = useLanguage();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    try {
      await api.post('/prayer-requests', data);
      toast.success(t('Your prayer request has been received. We will keep you in prayer.'));
      reset();
    } catch (err) {
      toast.error(getErrorMessage(err, t('Failed to submit prayer request')));
    }
  };

  return (
    <div>
      <Hero title={t('Prayer Request')} subtitle={t('Share your prayer need with us. Our church leadership will stand with you in prayer.')} size="small" image={PAGE_IMAGES.prayerRequest} />
      <section className="section-pad bg-white/60">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          <div>
            <SectionTitle eyebrow={t('We Are Here For You')} title={t('Let Us Pray Together')} align="left" />
            <p className="text-mutedtext leading-relaxed">{t('ECPR believes in the power of prayer. Submit your request and our team will pray with you. Your request is kept private and handled with care by church administrators.')}</p>
            <div className="mt-8 card bg-ivory p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-navy text-gold"><HeartHandshake size={22} /></div>
                <div>
                  <h3 className="font-semibold text-navy">{t('Confidential & Caring')}</h3>
                  <p className="mt-2 text-sm text-mutedtext">{t('Prayer requests submitted through this form are private and are only visible to authorized church administrators.')}</p>
                </div>
              </div>
            </div>
            <div className="mt-6 rounded-lg border border-gold/40 bg-white p-6">
              <p className="font-serif text-lg text-navy">"{t('Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God.')}"</p>
              <p className="mt-2 text-sm font-semibold text-burgundy">{t('Philippians 4:6')}</p>
            </div>
          </div>

          <div className="card p-6 md:p-8 bg-white/95">
            <h3 className="font-serif text-2xl font-bold text-navy">{t('Submit a Prayer Request')}</h3>
            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <div>
                <label className="label">{t('Full Name (optional)')}</label>
                <input className="input" {...register('fullName', { maxLength: { value: 100, message: t('Name is too long') } })} placeholder={t('Your name')} />
                {errors.fullName && <p className="mt-1 text-xs text-danger">{errors.fullName.message}</p>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">{t('Email (optional)')}</label>
                  <input type="email" className="input" {...register('email', { pattern: { value: /^\S+@\S+\.\S+$/, message: t('Invalid email') } })} placeholder={t('you@example.com')} />
                  {errors.email && <p className="mt-1 text-xs text-danger">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="label">{t('Phone (optional)')}</label>
                  <input className="input" {...register('phone', { pattern: { value: /^[+0-9\s()-]{7,20}$/, message: t('Invalid phone number') } })} placeholder={t('Phone number')} />
                  {errors.phone && <p className="mt-1 text-xs text-danger">{errors.phone.message}</p>}
                </div>
              </div>
              <div>
                <label className="label">{t('Prayer Request *')}</label>
                <textarea rows="6" className="input" {...register('request', { required: t('Prayer request is required'), minLength: { value: 5, message: t('Please provide more detail') }, maxLength: { value: 3000, message: t('Request is too long') } })} placeholder={t('Share your prayer need...')} />
                {errors.request && <p className="mt-1 text-xs text-danger">{errors.request.message}</p>}
              </div>
              <p className="text-xs text-mutedtext">{t('By submitting, you agree that this request will be reviewed privately by ECPR administrators.')}</p>
              <button type="submit" disabled={isSubmitting} className="btn-primary w-full sm:w-auto"><Send size={16} /> {isSubmitting ? t('Submitting...') : t('Submit Request')}</button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PrayerRequest;
