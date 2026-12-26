const dateLocale = () => {
  const lang = localStorage.getItem('ecpr_lang') || 'en';
  return lang === 'fr' ? 'fr-FR' : lang === 'rw' ? 'rw-RW' : 'en-GB';
};

export const formatDate = (value) => {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString(dateLocale(), { day: '2-digit', month: 'short', year: 'numeric' });
};

export const formatDateTime = (value) => {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString(dateLocale(), { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

export const truncate = (text = '', n = 120) => {
  if (!text) return '';
  return text.length > n ? text.slice(0, n).trim() + '...' : text;
};

export const getErrorMessage = (error, fallback = 'Something went wrong') =>
  error?.response?.data?.message || error?.message || fallback;
