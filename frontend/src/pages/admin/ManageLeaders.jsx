import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import LoadingSpinner from '../../components/LoadingSpinner';
import Pagination from '../../components/Pagination';
import ImageUpload from '../../components/ImageUpload';
import { getErrorMessage } from '../../utils/format';

const empty = { fullName:'', position:'', biography:'', responsibilities:'', contactEmail:'', phone:'', displayOrder:0, isActive:true };
const COUNTRIES = [
  { code: 'RW', name: 'Rwanda', dial: '+250' },
  { code: 'BI', name: 'Burundi', dial: '+257' },
  { code: 'CD', name: 'DR Congo', dial: '+243' },
  { code: 'KE', name: 'Kenya', dial: '+254' },
  { code: 'TZ', name: 'Tanzania', dial: '+255' },
  { code: 'UG', name: 'Uganda', dial: '+256' },
  { code: 'US', name: 'United States', dial: '+1' },
  { code: 'GB', name: 'United Kingdom', dial: '+44' },
];
const NAME_ALLOWED = /[^A-Za-zÀ-ÖØ-öø-ÿ' -]/g;
const detectCountry = (phone) => COUNTRIES.find((c) => phone?.startsWith(c.dial)) || COUNTRIES[0];

export default function ManageLeaders() {
  const [items,setItems]=useState([]); const [loading,setLoading]=useState(true);
  const [open,setOpen]=useState(false); const [editing,setEditing]=useState(null);
  const [deleteId,setDeleteId]=useState(null); const [page,setPage]=useState(1); const [pages,setPages]=useState(1);
  const [search,setSearch]=useState(''); const [q,setQ]=useState(''); const [imageFile,setImageFile]=useState(null);
  const [countryCode,setCountryCode]=useState('RW');
  const {register,handleSubmit,reset,setValue,watch,formState:{isSubmitting,errors}}=useForm({defaultValues:empty, mode:'onBlur'});
  const phoneValue = watch('phone');

  const load=async()=>{ setLoading(true); try{ const r=await api.get(`/leaders?page=${page}&limit=10&search=${encodeURIComponent(q)}`); setItems(r.data.items||[]); setPages(r.data.pages||1);}catch(e){toast.error(getErrorMessage(e));}finally{setLoading(false);} };
  useEffect(()=>{load();},[page,q]);

  const openNew=()=>{ setEditing(null); setImageFile(null); setCountryCode('RW'); reset({...empty, phone: '+250'}); setOpen(true); };
  const openEdit=(it)=>{
    const phone = it.phone || '';
    const c = detectCountry(phone);
    setEditing(it); setImageFile(null); setCountryCode(c.code);
    reset({...empty,...it, phone: phone || c.dial});
    setOpen(true);
  };

  const onCountryChange=(code)=>{
    const next = COUNTRIES.find((c)=>c.code===code) || COUNTRIES[0];
    const current = (phoneValue || '').trim();
    const prev = COUNTRIES.find((c)=>c.code===countryCode) || COUNTRIES[0];
    let local = current;
    if (current.startsWith(prev.dial)) local = current.slice(prev.dial.length);
    else if (current.startsWith('+')) local = current.replace(/^\+\d+/, '');
    local = local.replace(/\D/g,'');
    setCountryCode(next.code);
    setValue('phone', next.dial + local, { shouldDirty: true, shouldValidate: true });
  };

  const onSubmit=async(data)=>{
    try{
      const fd=new FormData();
      Object.entries(data).forEach(([k,v])=>fd.append(k, typeof v === 'string' ? v.trim() : (v ?? '')));
      if(imageFile) fd.append('image', imageFile);
      if(editing) await api.put(`/leaders/${editing._id}`, fd);
      else await api.post('/leaders', fd);
      toast.success(editing?'Leader updated':'Leader added'); setOpen(false); load();
    }catch(e){toast.error(getErrorMessage(e));}
  };
  const onDelete=async()=>{ try{ await api.delete(`/leaders/${deleteId}`); toast.success('Leader deleted'); setDeleteId(null); load(); }catch(e){toast.error(getErrorMessage(e));} };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="font-serif text-3xl font-bold text-navy">Manage Leadership</h1><p className="text-mutedtext">Add and update church leader profiles.</p></div>
        <button className="btn-primary" onClick={openNew}>Add Leader</button>
      </div>
      <div className="card p-4">
        <form onSubmit={(e)=>{e.preventDefault(); setPage(1); setQ(search);}} className="flex gap-2 max-w-md">
          <input className="input" placeholder="Search leaders..." value={search} onChange={e=>setSearch(e.target.value)} />
          <button className="btn-secondary">Search</button>
        </form>
      </div>
      <div className="card overflow-x-auto">
        {loading ? <div className="flex justify-center py-10"><LoadingSpinner/></div> : (
          <table className="min-w-full text-sm">
            <thead className="bg-lightgrey text-left text-navy"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Position</th><th className="px-4 py-3">Phone</th><th className="px-4 py-3">Active</th><th className="px-4 py-3">Actions</th></tr></thead>
            <tbody>
              {items.length===0 ? <tr><td colSpan="5" className="px-4 py-6 text-mutedtext">No leaders found.</td></tr> : items.map(it=>(
                <tr key={it._id} className="border-t">
                  <td className="px-4 py-3 font-medium text-navy">{it.fullName}</td>
                  <td className="px-4 py-3">{it.position}</td>
                  <td className="px-4 py-3">{it.phone || '-'}</td>
                  <td className="px-4 py-3">{it.isActive ? 'Yes' : 'No'}</td>
                  <td className="px-4 py-3 space-x-2"><button className="text-navy underline" onClick={()=>openEdit(it)}>Edit</button><button className="text-danger underline" onClick={()=>setDeleteId(it._id)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Pagination page={page} pages={pages} onChange={setPage} />

      <Modal open={open} title={editing?'Edit Leader':'Add Leader'} onClose={()=>setOpen(false)}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="label">Full Name *</label>
              <input
                className="input"
                {...register('fullName',{
                  required:'Full name is required',
                  minLength:{value:2,message:'Full name is too short'},
                  pattern:{value:/^[A-Za-zÀ-ÖØ-öø-ÿ' -]+$/, message:'Only letters, spaces, apostrophes, and hyphens are allowed'}
                })}
                onInput={(e)=>{ e.target.value = e.target.value.replace(NAME_ALLOWED,''); }}
              />
              {errors.fullName && <p className="mt-1 text-xs text-danger">{errors.fullName.message}</p>}
            </div>
            <div>
              <label className="label">Position *</label>
              <input className="input" {...register('position',{required:'Position is required'})} />
              {errors.position && <p className="mt-1 text-xs text-danger">{errors.position.message}</p>}
            </div>
          </div>
          <div><label className="label">Biography</label><textarea className="input" rows="4" {...register('biography')} /></div>
          <div><label className="label">Responsibilities</label><textarea className="input" rows="3" {...register('responsibilities')} /></div>
          <div className="grid gap-4 md:grid-cols-2">
            <div><label className="label">Contact Email</label><input className="input" type="email" {...register('contactEmail')} /></div>
            <div>
              <label className="label">Phone</label>
              <div className="flex gap-2">
                <select className="input max-w-[170px]" value={countryCode} onChange={(e)=>onCountryChange(e.target.value)}>
                  {COUNTRIES.map((c)=>(<option key={c.code} value={c.code}>{c.name} ({c.dial})</option>))}
                </select>
                <input
                  className="input"
                  {...register('phone',{
                    validate:(v)=> !v || v === detectCountry(v).dial || /^\+[1-9]\d{6,14}$/.test(v) || 'Enter a valid phone number with country code'
                  })}
                  onFocus={(e)=>{ if(!e.target.value) setValue('phone', (COUNTRIES.find(c=>c.code===countryCode)||COUNTRIES[0]).dial); }}
                  onInput={(e)=>{
                    const c = COUNTRIES.find(x=>x.code===countryCode) || COUNTRIES[0];
                    const raw = e.target.value || '';
                    const rest = raw.startsWith(c.dial) ? raw.slice(c.dial.length) : raw.replace(/[^\d]/g,'');
                    e.target.value = c.dial + rest.replace(/\D/g,'');
                    setValue('phone', e.target.value, { shouldDirty:true });
                  }}
                  placeholder="+250788123456"
                />
              </div>
              <p className="mt-1 text-xs text-mutedtext">Choose country; its code is added automatically.</p>
              {errors.phone && <p className="mt-1 text-xs text-danger">{errors.phone.message}</p>}
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div><label className="label">Display Order</label><input type="number" className="input" {...register('displayOrder')} /></div>
            <label className="mt-7 flex items-center gap-2 text-sm text-navy"><input type="checkbox" {...register('isActive')} /> Active (visible on website)</label>
          </div>
          <ImageUpload label="Photo" value={imageFile || editing?.image || ''} onChange={setImageFile} />
          <div className="flex justify-end gap-3"><button type="button" className="btn-outline" onClick={()=>setOpen(false)}>Cancel</button><button className="btn-primary" disabled={isSubmitting}>{isSubmitting?'Saving...':'Save'}</button></div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} title="Delete Leader" message="This leader profile will be permanently deleted." onCancel={()=>setDeleteId(null)} onConfirm={onDelete} />
    </div>
  );
}
