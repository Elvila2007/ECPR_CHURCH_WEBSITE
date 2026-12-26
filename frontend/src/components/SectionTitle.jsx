const SectionTitle = ({ eyebrow, title, subtitle, align = 'center', light = false }) => {
  const alignClass = align === 'left' ? 'text-left items-start' : 'text-center items-center';
  return (
    <div className={`mb-10 flex flex-col ${alignClass}`}>
      {eyebrow && <span className={`mb-2 inline-block text-sm font-bold uppercase tracking-widest ${light ? 'text-gold' : 'text-burgundy'}`}>{eyebrow}</span>}
      <h2 className={`font-serif text-3xl font-bold md:text-4xl ${light ? 'text-white' : 'text-navy'}`}>{title}</h2>
      <div className={`mt-4 h-1 w-16 rounded ${light ? 'bg-gold' : 'bg-gold'}`} />
      {subtitle && <p className={`mt-4 max-w-2xl text-base md:text-lg ${light ? 'text-gray-200' : 'text-mutedtext'}`}>{subtitle}</p>}
    </div>
  );
};

export default SectionTitle;
