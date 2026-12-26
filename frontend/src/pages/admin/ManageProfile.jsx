import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getErrorMessage } from '../../utils/format';

const ManageProfile = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    api.get('/profile').then(r => {
      const p = r.data.item || {};
      reset({
        ...p,
        objectives: (p.objectives || []).join('\n'),
        targetAudience: (p.targetAudience || []).join('\n'),
        phoneNumbers: (p.phoneNumbers || []).join(', '),
      });
    }).catch((e) => toast.error(getErrorMessage(e))).finally(() => setLoading(false));
  }, [reset]);

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      const payload = {
        ...data,
        objectives: data.objectives ? data.objectives.split('\n').map(s => s.trim()).filter(Boolean) : [],
        targetAudience: data.targetAudience ? data.targetAudience.split('\n').map(s => s.trim()).filter(Boolean) : [],
        phoneNumbers: data.phoneNumbers ? data.phoneNumbers.split(',').map(s => s.trim()).filter(Boolean) : [],
      };
      const res = await api.put('/profile', payload);
      toast.success('Church profile updated');
      const p = res.data.item;
      reset({ ...p, objectives: (p.objectives||[]).join('\n'), targetAudience: (p.targetAudience||[]).join('\n'), phoneNumbers: (p.phoneNumbers||[]).join(', ') });
    } catch (e) { toast.error(getErrorMessage(e)); } finally { setSaving(false); }
  };

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-navy">Church Profile</h1>
        <p className="text-mutedtext">Manage the public organization profile and contact information.</p>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label">Organization Name</label><input className="input" {...register('organizationName')} /></div>
          <div><label className="label">English Name</label><input className="input" {...register('englishName')} /></div>
        </div>
        <div><label className="label">Registration Details</label><textarea className="input" rows="3" {...register('registrationDetails')} /></div>
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label">Vision</label><textarea className="input" rows="3" {...register('vision')} /></div>
          <div><label className="label">Mission</label><textarea className="input" rows="3" {...register('mission')} /></div>
        </div>
        <div><label className="label">Objectives (one per line)</label><textarea className="input" rows="4" {...register('objectives')} /></div>
        <div><label className="label">History / Background (editable by admin; leave accurate)</label><textarea className="input" rows="5" {...register('history')} /></div>
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label">Geographic Scope</label><input className="input" {...register('geographicScope')} /></div>
          <div><label className="label">Address (optional, only if official)</label><input className="input" {...register('address')} placeholder="Leave blank if not official" /></div>
        </div>
        <div><label className="label">Target Audience (one per line)</label><textarea className="input" rows="4" {...register('targetAudience')} /></div>
        <div className="grid gap-4 md:grid-cols-3">
          <div><label className="label">Email</label><input className="input" {...register('email')} /></div>
          <div><label className="label">Phone Numbers (comma separated)</label><input className="input" {...register('phoneNumbers')} /></div>
          <div><label className="label">Website</label><input className="input" {...register('website')} /></div>
        </div>
        <div><label className="label">Logo URL</label><input className="input" {...register('logo')} placeholder="https://..." /></div>
        <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Profile'}</button>
      </form>
    </div>
  );
};

export default ManageProfile;
