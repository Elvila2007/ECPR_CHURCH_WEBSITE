import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getErrorMessage } from '../../utils/format';

export default function ManageSettings() {
  const [loading,setLoading]=useState(true); const [saving,setSaving]=useState(false);
  const {register,handleSubmit,reset}=useForm();

  useEffect(()=>{ api.get('/settings').then(r=>{ const s=r.data.item||{}; reset({
    ...s,
    phoneNumbers: (s.phoneNumbers||[]).join(', '),
    facebook: s.socialLinks?.facebook || '',
    youtube: s.socialLinks?.youtube || '',
    x: s.socialLinks?.x || '',
    instagram: s.socialLinks?.instagram || '',
  }); }).catch(e=>toast.error(getErrorMessage(e))).finally(()=>setLoading(false)); },[reset]);

  const onSubmit=async(data)=>{
    setSaving(true);
    try{
      const payload = {
        siteName: data.siteName,
        logo: data.logo,
        favicon: data.favicon,
        contactEmail: data.contactEmail,
        phoneNumbers: data.phoneNumbers ? data.phoneNumbers.split(',').map(s=>s.trim()).filter(Boolean) : [],
        footerText: data.footerText,
        defaultLanguage: data.defaultLanguage,
        maintenanceMode: !!data.maintenanceMode,
        socialLinks: { facebook: data.facebook||'', youtube: data.youtube||'', x: data.x||'', instagram: data.instagram||'' }
      };
      await api.put('/settings', payload);
      toast.success('Settings saved');
    }catch(e){ toast.error(getErrorMessage(e)); } finally { setSaving(false); }
  };

  if(loading) return <div className="flex justify-center py-20"><LoadingSpinner/></div>;
  return (
    <div className="space-y-6">
      <div><h1 className="font-serif text-3xl font-bold text-navy">Website Settings</h1><p className="text-mutedtext">Manage global website settings and contact details.</p></div>
      <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label">Site Name</label><input className="input" {...register('siteName')} /></div>
          <div><label className="label">Default Language</label><select className="input" {...register('defaultLanguage')}><option value="en">English</option><option value="fr">French</option></select></div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label">Contact Email</label><input className="input" {...register('contactEmail')} /></div>
          <div><label className="label">Phone Numbers (comma separated)</label><input className="input" {...register('phoneNumbers')} /></div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label">Logo URL</label><input className="input" {...register('logo')} /></div>
          <div><label className="label">Favicon URL</label><input className="input" {...register('favicon')} /></div>
        </div>
        <div><label className="label">Footer Text</label><input className="input" {...register('footerText')} /></div>
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label">Facebook URL</label><input className="input" {...register('facebook')} /></div>
          <div><label className="label">YouTube URL</label><input className="input" {...register('youtube')} /></div>
          <div><label className="label">X (Twitter) URL</label><input className="input" {...register('x')} /></div>
          <div><label className="label">Instagram URL</label><input className="input" {...register('instagram')} /></div>
        </div>
        <label className="flex items-center gap-2 text-sm text-navy"><input type="checkbox" {...register('maintenanceMode')} /> Maintenance mode</label>
        <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Settings'}</button>
      </form>
    </div>
  );
}
