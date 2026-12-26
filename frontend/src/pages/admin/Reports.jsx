import { useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatDate, getErrorMessage } from '../../utils/format';

const reports = [
  { key:'events', label:'Church Events Report', endpoint:'/events?limit=500', columns:[['Title','title'],['Date','eventDate'],['Location','location'],['Status','status']] },
  { key:'projects', label:'Development Projects Report', endpoint:'/projects?limit=500', columns:[['Title','title'],['Category','category'],['Status','status'],['Location','location'],['Start Date','startDate']] },
  { key:'ministries', label:'Ministries Report', endpoint:'/ministries?limit=500', columns:[['Name','name'],['Leader','leader'],['Status','status'],['Created','createdAt']] },
  { key:'donations', label:'Donations Report', endpoint:'/donations?limit=500', columns:[['Donor','donorName'],['Campaign','campaign'],['Amount','amount'],['Currency','currency'],['Status','paymentStatus'],['Date','donationDate']] },
  { key:'messages', label:'Contact Messages Report', endpoint:'/contact?limit=500', columns:[['Name','fullName'],['Email','email'],['Subject','subject'],['Status','status'],['Date','createdAt']] },
  { key:'prayers', label:'Prayer Requests Report', endpoint:'/prayer-requests?limit=500', columns:[['Name','fullName'],['Status','status'],['Date','createdAt']] },
  { key:'news', label:'News & Announcements Report', endpoint:'/news?limit=500', columns:[['Title','title'],['Category','category'],['Published','isPublished'],['Date','publishedAt']] },
];

function normalizeValue(key, value) {
  if (value === null || value === undefined || value === '') return '-';
  if (key.toLowerCase().includes('date') || key === 'createdAt' || key === 'publishedAt') return formatDate(value);
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
}

export default function Reports() {
  const [active, setActive] = useState(reports[0].key);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const current = reports.find(r => r.key === active);

  const load = async () => {
    setLoading(true);
    try {
      const r = await api.get(current.endpoint);
      let items = r.data.items || [];
      // client-side date filter when possible
      const dateKey = current.columns.find(c => c[1].toLowerCase().includes('date'))?.[1];
      if (dateKey && (from || to)) {
        const fromD = from ? new Date(from) : null;
        const toD = to ? new Date(to + 'T23:59:59') : null;
        items = items.filter(it => {
          const v = it[dateKey] ? new Date(it[dateKey]) : null;
          if (!v) return false;
          if (fromD && v < fromD) return false;
          if (toD && v > toD) return false;
          return true;
        });
      }
      setRows(items);
      toast.success(`Loaded ${items.length} record(s)`);
    } catch (e) { toast.error(getErrorMessage(e, 'Failed to load report')); }
    finally { setLoading(false); }
  };

  const exportCSV = () => {
    if (!rows.length) return toast.error('Load report data first');
    const headers = current.columns.map(c => c[0]);
    const lines = [headers.join(',')];
    rows.forEach(row => {
      const vals = current.columns.map(([, key]) => {
        const v = normalizeValue(key, row[key]);
        return `"${String(v).replace(/"/g,'""')}"`;
      });
      lines.push(vals.join(','));
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${current.key}-report.csv`; a.click(); URL.revokeObjectURL(url);
  };

  const exportPDF = () => {
    if (!rows.length) return toast.error('Load report data first');
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text('Eglise Chretienne de Pentecote au Rwanda (ECPR)', 14, 16);
    doc.setFontSize(11);
    doc.text(current.label, 14, 24);
    doc.setFontSize(9);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);
    autoTable(doc, {
      startY: 36,
      head: [current.columns.map(c => c[0])],
      body: rows.map(row => current.columns.map(([, key]) => normalizeValue(key, row[key]))),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [20, 33, 61] },
    });
    doc.save(`${current.key}-report.pdf`);
  };

  return (
    <div className="space-y-6">
      <div><h1 className="font-serif text-3xl font-bold text-navy">Reports</h1><p className="text-mutedtext">Generate and export real records from the database.</p></div>
      <div className="card p-4 space-y-4">
        <div className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="label">Report Type</label>
            <select className="input w-auto min-w-[260px]" value={active} onChange={e=>{setActive(e.target.value); setRows([]);}}>
              {reports.map(r => <option key={r.key} value={r.key}>{r.label}</option>)}
            </select>
          </div>
          <div><label className="label">From (optional)</label><input type="date" className="input" value={from} onChange={e=>setFrom(e.target.value)} /></div>
          <div><label className="label">To (optional)</label><input type="date" className="input" value={to} onChange={e=>setTo(e.target.value)} /></div>
          <button className="btn-secondary" onClick={load} disabled={loading}>{loading?'Loading...':'Load Report'}</button>
          <button className="btn-outline" onClick={exportCSV}>Export CSV</button>
          <button className="btn-primary" onClick={exportPDF}>Export PDF</button>
          <button className="btn-outline" onClick={()=>window.print()}>Print</button>
        </div>
        <p className="text-sm text-mutedtext">Records loaded: <span className="font-semibold text-navy">{rows.length}</span></p>
      </div>

      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-lightgrey text-left text-navy"><tr>{current.columns.map(c=><th key={c[0]} className="px-4 py-3">{c[0]}</th>)}</tr></thead>
          <tbody>
            {rows.length===0 ? <tr><td colSpan={current.columns.length} className="px-4 py-6 text-mutedtext">No data loaded. Click "Load Report".</td></tr> : rows.map((row, idx) => (
              <tr key={row._id || idx} className="border-t">{current.columns.map(([,key]) => <td key={key} className="px-4 py-3">{normalizeValue(key, row[key])}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
