const Pagination = ({ page, pages, onChange }) => {
  if (!pages || pages <= 1) return null;
  const items = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) items.push(i);
    else if (items[items.length - 1] !== '...') items.push('...');
  }
  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
      <button className="btn-outline px-3 py-1.5 text-sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>Prev</button>
      {items.map((it, idx) => it === '...' ? (
        <span key={`d-${idx}`} className="px-2 text-mutedtext">...</span>
      ) : (
        <button key={it} onClick={() => onChange(it)} className={`rounded-md px-3 py-1.5 text-sm font-semibold ${it === page ? 'bg-navy text-white' : 'border border-gray-300 text-navy hover:bg-lightgrey'}`}>{it}</button>
      ))}
      <button className="btn-outline px-3 py-1.5 text-sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button>
    </div>
  );
};

export default Pagination;
